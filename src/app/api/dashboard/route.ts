import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const monthStart = new Date(todayStart.getFullYear(), todayStart.getMonth(), 1);

    const [todayInvoices, monthInvoices, totalCustomers, totalProducts, recentInvoices] =
      await Promise.all([
        prisma.invoice.findMany({
          where: { createdAt: { gte: todayStart } },
        }),
        prisma.invoice.findMany({
          where: { createdAt: { gte: monthStart } },
        }),
        prisma.customer.count(),
        prisma.product.count(),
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
      ]);

    const lowStockProducts = await prisma.product.findMany({
      where: {
        stockQuantity: { lte: 10 },
      },
      select: {
        id: true,
        name: true,
        stockQuantity: true,
        lowStockLevel: true,
      },
    });

    const todaySales = todayInvoices.reduce((sum, inv) => sum + inv.grandTotal, 0);
    const monthlySales = monthInvoices.reduce((sum, inv) => sum + inv.grandTotal, 0);
    const totalProfit = Math.round(monthlySales * 0.3);
    const couponUsage = monthInvoices.filter((inv) => inv.couponDiscount > 0).length;

    const salesLast7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const dayInvoices = await prisma.invoice.findMany({
        where: {
          createdAt: { gte: date, lt: nextDate },
        },
      });
      const daySales = dayInvoices.reduce((sum, inv) => sum + inv.grandTotal, 0);

      salesLast7Days.push({
        date: date.toLocaleDateString("en-US", { weekday: "short" }),
        sales: daySales,
      });
    }

    return NextResponse.json({
      todaySales,
      monthlySales,
      totalCustomers,
      totalProducts,
      totalProfit,
      couponUsage,
      recentInvoices: recentInvoices.map((inv) => ({
        ...inv,
        createdAt: inv.createdAt.toISOString(),
      })),
      lowStockProducts,
      bestSellingProducts: [],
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
        recentInvoices: [],
        lowStockProducts: [],
        bestSellingProducts: [],
        salesLast7Days: [
          { date: "Mon", sales: 0 },
          { date: "Tue", sales: 0 },
          { date: "Wed", sales: 0 },
          { date: "Thu", sales: 0 },
          { date: "Fri", sales: 0 },
          { date: "Sat", sales: 0 },
          { date: "Sun", sales: 0 },
        ],
      },
      { status: 200 }
    );
  }
}
