import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/api-auth";

export async function GET(req: NextRequest) {
  const auth = await requirePermission("products");
  if ("error" in auth) return auth.error;
  try {
    const { searchParams } = new URL(req.url);
    const all = searchParams.get("all");
    const search = searchParams.get("search");
    const category = searchParams.get("cat");
    const includeCategory = searchParams.get("withCategory") === "true";

    const where: any = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { barcode: { contains: search, mode: "insensitive" } },
        { sku: { contains: search, mode: "insensitive" } },
      ];
    }
    if (category) {
      where.category = { name: category };
    }

    const products = await (all
      ? prisma.product.findMany({
          where: { isActive: true },
          include: includeCategory ? { category: true } : undefined,
          orderBy: { name: "asc" },
          take: 200, // limit to prevent overload
        })
      : prisma.product.findMany({
          where,
          include: includeCategory ? { category: true } : undefined,
          orderBy: { name: "asc" },
          take: 200,
        }));

    const response = NextResponse.json({ products });
    response.headers.set("Cache-Control", "public, s-maxage=30, stale-while-revalidate=60");
    return response;
  } catch (error) {
    console.error("Products API error:", error);
    return NextResponse.json({ products: [] }, { status: 200 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requirePermission("products");
    if ("error" in auth) return auth.error;
    const data = await req.json();
    const product = await prisma.product.create({
      data: {
        name: data.name,
        categoryId: data.categoryId,
        barcode: data.barcode,
        sku: data.sku,
        imageUrl: data.imageUrl,
        fabric: data.fabric,
        color: data.color,
        purchasePrice: data.purchasePrice || 0,
        sellingPrice: data.sellingPrice || 0,
        stockQuantity: data.stockQuantity || 0,
        lowStockLevel: data.lowStockLevel || 10,
        supplier: data.supplier,
        description: data.description,
      },
      include: { category: true },
    });
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("Product create error:", error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const auth = await requirePermission("products");
    if ("error" in auth) return auth.error;
    const data = await req.json();
    const { id, ...updateData } = data;
    const product = await prisma.product.update({
      where: { id },
      data: updateData,
      include: { category: true },
    });
    return NextResponse.json({ product });
  } catch (error) {
    console.error("Product update error:", error);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await requirePermission("products");
    if ("error" in auth) return auth.error;
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Product ID required" }, { status: 400 });
    }
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Product delete error:", error);
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}
