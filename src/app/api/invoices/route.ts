import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generateInvoiceNumber, incrementInvoiceNumber } from "@/lib/invoice-server";
import { requirePermission } from "@/lib/api-auth";

export async function GET(req: NextRequest) {
  const auth = await requirePermission("invoices");
  if ("error" in auth) return auth.error;
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search");
    const limit = parseInt(searchParams.get("limit") || "50");
    const includeDetails = searchParams.get("details") === "true";

    const where: any = {};
    if (search) {
      where.OR = [
        { invoiceNumber: { contains: search, mode: "insensitive" } },
        { customerName: { contains: search, mode: "insensitive" } },
      ];
    }

    // Only include items/coupon/customer when details=true (list view doesn't need them)
    const invoices = await prisma.invoice.findMany({
      where,
      include: includeDetails
        ? { items: true, invoiceCoupon: { include: { coupon: true } }, customer: true }
        : { items: { select: { id: true } } }, // just count items
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    const response = NextResponse.json({ invoices });
    response.headers.set("Cache-Control", "public, s-maxage=30, stale-while-revalidate=60");
    return response;
  } catch (error) {
    console.error("Invoices API error:", error);
    return NextResponse.json({ invoices: [] }, { status: 200 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requirePermission("invoices");
    if ("error" in auth) return auth.error;

    const data = await req.json();
    const invoiceNumber = await generateInvoiceNumber();

    // Create the invoice with all items (both inventory and quick-bill)
    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber,
        customerId: data.customerId,
        customerName: data.customerName || "Walk-in Customer",
        customerPhone: data.customerPhone || "",
        subtotal: data.subtotal,
        discountTotal: data.discountTotal,
        taxRate: data.taxRate || 0,
        taxAmount: data.taxAmount || 0,
        couponDiscount: data.couponDiscount || 0,
        grandTotal: data.grandTotal,
        amountPaid: data.amountPaid || data.grandTotal,
        paymentMethod: data.paymentMethod || "cash",
        notes: data.notes,
        items: {
          create: data.items.map((item: any) => ({
            productId: item.productId,
            productName: item.productName,
            quantity: item.quantity || 1,
            price: item.price || 0,
            discountType: item.discountType,
            discountValue: item.discountValue || 0,
            discountAmount: item.discountAmount || 0,
            total: item.total || 0,
          })),
        },
        ...(data.couponId
          ? {
              invoiceCoupon: {
                create: { couponId: data.couponId },
              },
            }
          : {}),
      },
      include: {
        items: true,
        invoiceCoupon: { include: { coupon: true } },
      },
    });

    // Update coupon usage
    if (data.couponId) {
      await prisma.coupon.update({
        where: { id: data.couponId },
        data: { currentUses: { increment: 1 } },
      });
    }

    // Update customer total spent and visit count (upsert in case customer was created locally)
    if (data.customerId) {
      try {
        await prisma.customer.upsert({
          where: { id: data.customerId },
          update: {
            totalSpent: { increment: data.grandTotal || 0 },
            visitCount: { increment: 1 },
            lastVisitAt: new Date(),
          },
          create: {
            id: data.customerId,
            name: data.customerName || "Walk-in Customer",
            phone: data.customerPhone || "0000000000",
            totalSpent: data.grandTotal || 0,
            visitCount: 1,
            lastVisitAt: new Date(),
          },
        });
      } catch (err) {
        // If customer upsert fails (e.g. duplicate phone), just log and continue
        console.error("Customer upsert error:", err);
      }
    }

    // Handle stock for inventory items and optionally save quick items
    for (const item of data.items || []) {
      // For items that came from inventory, decrement stock (skip if product doesn't exist)
      if (item.productId) {
        try {
          await prisma.product.update({
            where: { id: item.productId },
            data: { stockQuantity: { decrement: item.quantity || 1 } },
          });

          await prisma.stockEntry.create({
            data: {
              productId: item.productId,
              type: "sale",
              quantity: -(item.quantity || 1),
              notes: `Sold via invoice ${invoiceNumber}`,
            },
          });
        } catch (err) {
          // Product might not exist in DB (e.g. demo/test data), skip stock update
          console.error("Product stock update skipped:", err);
        }
      }

      // For quick-bill items with saveToInventory flag, create product
      if (item.isQuickItem && item.saveToInventory) {
        try {
          await prisma.product.create({
            data: {
              name: item.productName || "Quick Item",
              fabric: item.fabric || "",
              color: item.color || "",
              sellingPrice: item.price || 0,
              purchasePrice: item.purchasePrice || 0,
              stockQuantity: item.quantity || 1,
              description: item.notes || "",
              isActive: true,
            },
          });
        } catch (err) {
          console.error("Failed to save quick item to inventory:", err);
        }
      }
    }

    await incrementInvoiceNumber();

    return NextResponse.json({ invoice }, { status: 201 });
  } catch (error) {
    console.error("Invoice create error:", error);
    return NextResponse.json({ error: "Failed to create invoice" }, { status: 500 });
  }
}
