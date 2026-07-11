import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/api-auth";

export async function GET(req: NextRequest) {
  const auth = await requirePermission("coupons");
  if ("error" in auth) return auth.error;
  try {
    const { searchParams } = new URL(req.url);
    const activeOnly = searchParams.get("active") === "true";

    const where: any = {};
    if (activeOnly) {
      where.isActive = true;
      where.validFrom = { lte: new Date() };
      where.validUntil = { gte: new Date() };
    }

    const coupons = await prisma.coupon.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    const response = NextResponse.json({ coupons });
    response.headers.set("Cache-Control", "public, s-maxage=30, stale-while-revalidate=60");
    return response;
  } catch (error) {
    console.error("Coupons API error:", error);
    return NextResponse.json({ coupons: [] }, { status: 200 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requirePermission("coupons");
    if ("error" in auth) return auth.error;
    const data = await req.json();
    const coupon = await prisma.coupon.create({
      data: {
        name: data.name,
        code: data.code.toUpperCase(),
        imageUrl: data.imageUrl,
        discountType: data.discountType || "fixed",
        discountValue: data.discountValue,
        minPurchase: data.minPurchase || 0,
        maxUses: data.maxUses || 0,
        validFrom: new Date(data.validFrom),
        validUntil: new Date(data.validUntil),
        isActive: data.isActive ?? true,
        termsConditions: data.termsConditions,
      },
    });
    return NextResponse.json({ coupon }, { status: 201 });
  } catch (error) {
    console.error("Coupon create error:", error);
    return NextResponse.json({ error: "Failed to create coupon" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const auth = await requirePermission("coupons");
    if ("error" in auth) return auth.error;
    const data = await req.json();
    const { id, ...updateData } = data;
    if (updateData.validFrom) updateData.validFrom = new Date(updateData.validFrom);
    if (updateData.validUntil) updateData.validUntil = new Date(updateData.validUntil);
    if (updateData.code) updateData.code = updateData.code.toUpperCase();

    const coupon = await prisma.coupon.update({
      where: { id },
      data: updateData,
    });
    return NextResponse.json({ coupon });
  } catch (error) {
    console.error("Coupon update error:", error);
    return NextResponse.json({ error: "Failed to update coupon" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await requirePermission("coupons");
    if ("error" in auth) return auth.error;
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Coupon ID required" }, { status: 400 });
    }
    await prisma.coupon.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Coupon delete error:", error);
    return NextResponse.json({ error: "Failed to delete coupon" }, { status: 500 });
  }
}
