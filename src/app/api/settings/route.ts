import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    // Use upsert to avoid sequential findUnique+create (and eliminate race condition)
    const settings = await prisma.businessSetting.upsert({
      where: { id: "default" },
      update: {},
      create: { id: "default" },
    });

    const response = NextResponse.json({ settings });
    response.headers.set("Cache-Control", "public, s-maxage=60, stale-while-revalidate=120");
    return response;
  } catch (error) {
    console.error("Settings API error:", error);
    return NextResponse.json({
      settings: { businessName: "Vibhashi Boutique", address: "", phone: "", email: "", gstNumber: "", logoUrl: "", invoicePrefix: "INV", invoiceNextNumber: 1, taxRate: 0, currency: "₹", lowStockThreshold: 10, enableGst: true, enableCoupons: true, thermalPrinterEnabled: false },
    }, { status: 200 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const data = await req.json();
    const settings = await prisma.businessSetting.upsert({
      where: { id: "default" },
      update: data,
      create: { id: "default", ...data },
    });
    return NextResponse.json({ settings });
  } catch (error) {
    console.error("Settings update error:", error);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
