import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/api-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await requirePermission("dashboard");
    if ("error" in auth) return auth.error;

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const monthStart = new Date(todayStart.getFullYear(), todayStart.getMonth(), 1);
    const sixDaysAgo = new Date();
    sixDaysAgo.setDate(sixDaysAgo.getDate() - 6);
    sixDaysAgo.setHours(0, 0, 0, 0);

    // Fetch settings first for dynamic lowStockThreshold
    const lowStockThreshold = (await prisma.businessSetting.findUnique({
      where: { id: "default" },
      select: { lowStockThreshold: true },
    }))?.lowStockThreshold ?? 10;

    const [
      todayAgg,
      monthAgg,
      monthCouponCount,
      totalCustomers,
      totalProducts,
      recentInvoices,
      lowStockProducts,
      bestSellingData,
      newCustomersThisMonth,
      last7DaysAgg,
      profitItems,
    ] = await Promise.all([
      prisma.invoice.aggregate({
        where: { createdAt: { gte: todayStart } },
        _sum: { grandTotal: true },
      }),
      prisma.invoice.aggregate({
        where: { createdAt: { gte: monthStart } },
        _sum: { grandTotal: true },
      }),
      prisma.invoice.count({
        where: { createdAt: { gte: monthStart }, couponDiscount: { gt: 0 } },
      }),
      prisma.customer.count(),
      prisma.product.count({ where: { isActive: true } }),
      prisma.invoice.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        select: { id: true, invoiceNumber: true, customerName: true, grandTotal: true, createdAt: true, paymentMethod: true },
      }),
      prisma.product.findMany({
        where: { stockQuantity: { lte: lowStockThreshold }, isActive: true },
        select: { id: true, name: true, stockQuantity: true, lowStockLevel: true },
      }),
      prisma.invoiceItem.groupBy({
        by: ["productName"],
        _sum: { quantity: true, total: true },
        orderBy: { _sum: { quantity: "desc" } },
        take: 5,
      }),
      prisma.customer.count({ where: { createdAt: { gte: monthStart } } }),
      prisma.invoice.findMany({
        where: { createdAt: { gte: sixDaysAgo } },
        select: { createdAt: true, grandTotal: true },
      }),
      prisma.invoiceItem.findMany({
        where: { invoice: { createdAt: { gte: monthStart } } },
        select: { price: true, quantity: true, product: { select: { purchasePrice: true } } },
      }),
    ]);

    const todaySales = todayAgg._sum.grandTotal || 0;
    const monthlySales = monthAgg._sum.grandTotal || 0;

    // Profit calculation
    let totalProfit = 0;
    for (const item of profitItems) {
      const purchasePrice = item.product?.purchasePrice || item.price * 0.6;
      totalProfit += (item.price - purchasePrice) * item.quantity;
    }

    // Build 7-day sales from the single fetched data — 1 DB query + 7 in-memory filters
    const salesLast7Days: { date: string; sales: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);
      const daySales = last7DaysAgg
        .filter((inv) => inv.createdAt >= date && inv.createdAt < nextDate)
        .reduce((sum, inv) => sum + inv.grandTotal, 0);
      salesLast7Days.push({
        date: date.toLocaleDateString("en-US", { weekday: "short" }),
        sales: daySales,
      });
    }

    const bestSellingProducts = bestSellingData.map((item) => ({
      id: item.productName,
      name: item.productName,
      totalSold: item._sum.quantity || 0,
      revenue: item._sum.total || 0,
    }));

    const response = NextResponse.json({
      todaySales,
      monthlySales,
      totalCustomers,
      totalProducts,
      totalProfit: Math.round(totalProfit),
      couponUsage: monthCouponCount,
      newCustomersThisMonth,
      recentInvoices: recentInvoices.map((inv) => ({ ...inv, createdAt: inv.createdAt.toISOString() })),
      lowStockProducts,
      bestSellingProducts,
      salesLast7Days,
    });
    response.headers.set("Cache-Control", "public, s-maxage=60, stale-while-revalidate=120");
    return response;
  } catch (error) {
    console.error("Dashboard API error:", error);
    return NextResponse.json({
      todaySales: 0, monthlySales: 0, totalCustomers: 0, totalProducts: 0,
      totalProfit: 0, couponUsage: 0, newCustomersThisMonth: 0,
      recentInvoices: [], lowStockProducts: [], bestSellingProducts: [],
      salesLast7Days: Array.from({ length: 7 }, (_, i) => ({
        date: ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i],
        sales: 0,
      })),
    }, { status: 200 });
  }
}
