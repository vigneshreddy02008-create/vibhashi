import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/api-auth";

export async function GET(req: NextRequest) {
  const auth = await requirePermission("customers");
  if ("error" in auth) return auth.error;
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const limit = parseInt(searchParams.get("limit") || "50");

    const where: any = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { phone: { contains: search, mode: "insensitive" } },
      ];
    }

    const customers = await prisma.customer.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: Math.min(limit, 100),
    });

    const response = NextResponse.json({ customers });
    response.headers.set("Cache-Control", "public, s-maxage=30, stale-while-revalidate=60");
    return response;
  } catch (error) {
    console.error("Customers API error:", error);
    return NextResponse.json({ customers: [] }, { status: 200 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requirePermission("customers");
    if ("error" in auth) return auth.error;
    const { name, phone } = await req.json();

    if (!name || !phone) {
      return NextResponse.json({ error: "Name and phone are required" }, { status: 400 });
    }

    const existing = await prisma.customer.findUnique({ where: { phone } });
    if (existing) {
      return NextResponse.json({ customer: existing });
    }

    const customer = await prisma.customer.create({
      data: { name, phone },
    });

    return NextResponse.json({ customer }, { status: 201 });
  } catch (error) {
    console.error("Customer create error:", error);
    return NextResponse.json({ error: "Failed to create customer" }, { status: 500 });
  }
}
