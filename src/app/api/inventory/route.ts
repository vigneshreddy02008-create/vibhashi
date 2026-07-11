import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/api-auth";

export async function POST(req: NextRequest) {
  const auth = await requirePermission("inventory");
  if ("error" in auth) return auth.error;
  try {
    const data = await req.json();
    const { productId, quantity, unitPrice, supplier, notes } = data;

    if (!productId || !quantity) {
      return NextResponse.json({ error: "Product ID and quantity are required" }, { status: 400 });
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const [updatedProduct] = await Promise.all([
      prisma.product.update({
        where: { id: productId },
        data: { stockQuantity: { increment: quantity } },
      }),
      prisma.purchaseEntry.create({
        data: {
          productId,
          supplier: supplier || product.supplier,
          quantity,
          unitPrice: unitPrice || 0,
          totalCost: (unitPrice || 0) * quantity,
          notes: notes || "Stock purchased",
        },
      }),
      prisma.stockEntry.create({
        data: {
          productId,
          type: "purchase",
          quantity,
          notes: notes || "Stock purchased",
        },
      }),
    ]);

    return NextResponse.json({ product: updatedProduct }, { status: 200 });
  } catch (error) {
    console.error("Inventory API error:", error);
    return NextResponse.json({ error: "Failed to process inventory" }, { status: 500 });
  }
}
