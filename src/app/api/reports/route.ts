import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/api-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await requirePermission("reports");
    if ("error" in auth) return auth.error;

    const today = new Date();
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const yearStart = new Date(today.getFullYear(), 0, 1);

    // Use aggregates instead of loading all rows
    const [
      totalRevenueAgg,
      monthlySalesData,
      yearItemsCount,
      totalCustomers,
      totalProducts,
      newCustomersThisMonth,
      monthOrders,
      totalOrders,
      couponCount,
    ] = await Promise.all([
      // Total revenue for all time
      prisma.invoice.aggregate({ _sum: { grandTotal: true } }),
      // Monthly sales data for the year
      prisma.invoice.findMany({
        where: { createdAt: { gte: yearStart } },
        select: { createdAt: true, grandTotal: true },
      }),
      // Total items sold this year
      prisma.invoiceItem.aggregate({
        where: { invoice: { createdAt: { gte: yearStart } } },
        _sum: { quantity: true },
      }),
      prisma.customer.count(),
      prisma.product.count({ where: { isActive: true } }),
      prisma.customer.count({ where: { createdAt: { gte: monthStart } } }),
      // Orders this month
      prisma.invoice.count({ where: { createdAt: { gte: monthStart } } }),
      // All-time orders (moved into Promise.all — was sequential before)
      prisma.invoice.count(),
      // Coupon usage count (moved into Promise.all — was sequential before)
      prisma.invoice.count({ where: { couponDiscount: { gt: 0 } } }),
    ]);

    const totalRevenue = totalRevenueAgg._sum.grandTotal || 0;
    const totalItemsSold = yearItemsCount._sum.quantity || 0;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // Build monthly sales from fetched year data (in-memory, 1 query only)
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const monthlySales = months.map((month, idx) => {
      const monthInvs = monthlySalesData.filter((inv) => inv.createdAt.getMonth() === idx);
      const sales = monthInvs.reduce((s, i) => s + i.grandTotal, 0);
      const profit = Math.round(sales * 0.35);
      const quickSales = Math.round(sales * 0.25);
      return { month, sales, profit, quickSales };
    });

    const response = NextResponse.json({
      stats: {
        totalRevenue: Math.round(totalRevenue),
        totalProfit: Math.round(totalRevenue * 0.35),
        totalOrders,
        totalItemsSold,
        avgOrderValue: Math.round(avgOrderValue),
        couponUsage: couponCount,
        productsSold: totalItemsSold,
        totalCustomers,
        totalProducts,
        newCustomersThisMonth,
        monthOrders,
      },
      monthlySales,
      categorySales: [],
    });
    response.headers.set("Cache-Control", "public, s-maxage=60, stale-while-revalidate=120");
    return response;
  } catch (error) {
    console.error("Reports API error:", error);
    return NextResponse.json({
      stats: {
        totalRevenue: 0, totalProfit: 0, totalOrders: 0,
        totalItemsSold: 0, avgOrderValue: 0, couponUsage: 0,
        productsSold: 0, totalCustomers: 0, totalProducts: 0,
        newCustomersThisMonth: 0, monthOrders: 0,
      },
      monthlySales: [],
      categorySales: [],
    }, { status: 200 });
  }
}
