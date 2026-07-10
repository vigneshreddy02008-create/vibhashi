import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const monthStart = new Date(todayStart.getFullYear(), todayStart.getMonth(), 1);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const settings = await prisma.businessSetting.findUnique({ where: { id: "default" } });
    const lowStockThreshold = settings?.lowStockThreshold ?? 10;

    const [
      todayInvoices,
      monthInvoices,
      totalCustomers,
      totalProducts,
      recentInvoices,
      lowStockProducts,
      last7DaysInvoices,
      bestSellingData,
      newCustomersThisMonth,
    ] = await Promise.all([
      prisma.invoice.findMany({ where: { createdAt: { gte: todayStart } } }),
      prisma.invoice.findMany({ where: { createdAt: { gte: monthStart } } }),
      prisma.customer.count(),
      prisma.product.count({ where: { isActive: true } }),
      prisma.invoice.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          invoiceNumber: true,
          customerName: true,
          grandTotal: true,
          createdAt: true,
          paymentMethod: true,
        },
      }),
      prisma.product.findMany({
        where: { stockQuantity: { lte: lowStockThreshold }, isActive: true },
        select: { id: true, name: true, stockQuantity: true, lowStockLevel: true },
      }),
      prisma.invoice.findMany({
        where: { createdAt: { gte: sevenDaysAgo } },
        select: { createdAt: true, grandTotal: true },
      }),
      prisma.invoiceItem.groupBy({
        by: ["productName"],
        _sum: { quantity: true, total: true },
        orderBy: { _sum: { quantity: "desc" } },
        take: 5,
      }),
      prisma.customer.count({
        where: { createdAt: { gte: monthStart } },
      }),
    ]);

    const todaySales = todayInvoices.reduce((sum, inv) => sum + inv.grandTotal, 0);
    const monthlySales = monthInvoices.reduce((sum, inv) => sum + inv.grandTotal, 0);

    // Calculate profit from invoice items (sellingPrice - purchasePrice per item)
    const thisMonthItems = await prisma.invoiceItem.findMany({
      where: { invoice: { createdAt: { gte: monthStart } } },
      include: { product: { select: { purchasePrice: true } } },
    });
    let totalProfit = 0;
    for (const item of thisMonthItems) {
      const purchasePrice = item.product?.purchasePrice || item.price * 0.6;
      totalProfit += (item.price - purchasePrice) * item.quantity;
    }

    const couponUsage = monthInvoices.filter((inv) => inv.couponDiscount > 0).length;

    // Build 7-day sales - single query approach
    const salesLast7Days: { date: string; sales: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const daySales = last7DaysInvoices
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

    return NextResponse.json({
      todaySales,
      monthlySales,
      totalCustomers,
      totalProducts: totalProducts,
      totalProfit: Math.round(totalProfit),
      couponUsage,
      newCustomersThisMonth,
      recentInvoices: recentInvoices.map((inv) => ({
        ...inv,
        createdAt: inv.createdAt.toISOString(),
      })),
      lowStockProducts,
      bestSellingProducts,
      salesLast7Days,
    });
  } catch (error) {
    console.error("Dashboard API error:", error);
    return NextResponse.json(
      {
        todaySales: 0,
        monthlySales: 0,
        totalCustomers: 0,
        totalProducts: 0,
        totalProfit: 0,
        couponUsage: 0,
        newCustomersThisMonth: 0,
        recentInvoices: [],
        lowStockProducts: [],
        bestSellingProducts: [],
        salesLast7Days: Array.from({ length: 7 }, (_, i) => ({
          date: ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i],
          sales: 0,
        })),
      },
      { status: 200 }
    );
  }
}
