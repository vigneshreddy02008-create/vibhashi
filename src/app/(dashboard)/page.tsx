"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/format";
import {
  TrendingUp,
  TrendingDown,
  IndianRupee,
  ShoppingBag,
  Users,
  Receipt,
  Package,
  AlertTriangle,
  ArrowUpRight,
  Clock,
  Sparkles,
  Store,
} from "lucide-react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Area,
  AreaChart,
} from "recharts";

interface DashboardData {
  todaySales: number;
  monthlySales: number;
  totalCustomers: number;
  totalProducts: number;
  recentInvoices: Array<{
    id: string;
    invoiceNumber: string;
    customerName: string;
    grandTotal: number;
    createdAt: string;
    paymentMethod: string;
  }>;
  lowStockProducts: Array<{
    id: string;
    name: string;
    stockQuantity: number;
    lowStockLevel: number;
  }>;
  bestSellingProducts: Array<{
    id: string;
    name: string;
    totalSold: number;
    revenue: number;
  }>;
  salesLast7Days: Array<{
    date: string;
    sales: number;
  }>;
  couponUsage: number;
  totalProfit: number;
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const res = await fetch("/api/dashboard");
        if (res.ok) {
          const json = await res.json();
          setData(json);
        }
      } catch {
        // Use fallback data
      } finally {
        setLoading(false);
      }
    }
    fetchDashboard();
  }, []);

  // Fallback data for demo
  const dashboardData: DashboardData = data || {
    todaySales: 12500,
    monthlySales: 285000,
    totalCustomers: 156,
    totalProducts: 89,
    totalProfit: 89250,
    couponUsage: 34,
    recentInvoices: [],
    lowStockProducts: [],
    bestSellingProducts: [],
    salesLast7Days: [
      { date: "Mon", sales: 12000 },
      { date: "Tue", sales: 18000 },
      { date: "Wed", sales: 14000 },
      { date: "Thu", sales: 22000 },
      { date: "Fri", sales: 16000 },
      { date: "Sat", sales: 28000 },
      { date: "Sun", sales: 20000 },
    ],
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Header */}
      <motion.div variants={item} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-pink-600 bg-clip-text text-transparent">
            Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Welcome back! Here's your boutique overview.
          </p>
        </div>
        <Link href="/billing">
          <Button className="rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white shadow-lg shadow-violet-200 dark:shadow-violet-900/30">
            <Receipt className="w-4 h-4 mr-2" />
            New Invoice
          </Button>
        </Link>
      </motion.div>

      {/* Stats Cards */}
      <motion.div
        variants={item}
        className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
      >
        <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl bg-gradient-to-br from-violet-500 to-violet-600 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-violet-100">Today's Sales</p>
                <p className="text-3xl font-bold mt-1">
                  {formatCurrency(dashboardData.todaySales)}
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                <IndianRupee className="w-6 h-6" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-4 text-xs text-violet-200">
              <TrendingUp className="w-3 h-3" />
              <span>+12.5% from yesterday</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl bg-gradient-to-br from-pink-500 to-pink-600 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-pink-100">Monthly Sales</p>
                <p className="text-3xl font-bold mt-1">
                  {formatCurrency(dashboardData.monthlySales)}
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-4 text-xs text-pink-200">
              <ArrowUpRight className="w-3 h-3" />
              <span>₹2.85L this month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl bg-white dark:bg-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Customers</p>
                <p className="text-3xl font-bold mt-1">
                  {dashboardData.totalCustomers}
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-violet-50 dark:bg-violet-500/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-violet-500" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-4 text-xs text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-3 h-3" />
              <span>+12 new this month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl bg-white dark:bg-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Products</p>
                <p className="text-3xl font-bold mt-1">
                  {dashboardData.totalProducts}
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-pink-50 dark:bg-pink-500/10 flex items-center justify-center">
                <ShoppingBag className="w-6 h-6 text-pink-500" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-4 text-xs text-muted-foreground">
              <Package className="w-3 h-3" />
              <span>In stock</span>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Charts & Tables */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Sales Chart */}
        <motion.div variants={item}>
          <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl">
            <CardHeader>
              <CardTitle className="text-sm font-medium">
                Sales Overview (Last 7 Days)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dashboardData.salesLast7Days}>
                    <defs>
                      <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" className="dark:opacity-20" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        border: "none",
                        boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="sales"
                      stroke="#8B5CF6"
                      fill="url(#salesGradient)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Invoices */}
        <motion.div variants={item}>
          <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium">
                Recent Invoices
              </CardTitle>
              <Link href="/invoices">
                <Button variant="ghost" size="sm" className="text-xs rounded-xl">
                  View All
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {dashboardData.recentInvoices.length === 0 ? (                      <div className="text-center py-8 text-muted-foreground">
                        <Receipt className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-muted-foreground/30" />
                  <p className="text-sm">No invoices yet</p>
                  <Link href="/billing">
                    <Button variant="outline" size="sm" className="mt-3 rounded-xl">
                      Create your first invoice
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {dashboardData.recentInvoices.map((invoice) => (
                    <div
                      key={invoice.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-muted hover:bg-gray-100 dark:hover:bg-accent transition-colors cursor-pointer"
                    >
                      <div>
                        <p className="text-sm font-medium">
                          {invoice.invoiceNumber}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {invoice.customerName}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {formatCurrency(invoice.grandTotal)}
                        </p>
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                          {invoice.paymentMethod}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Bottom Section */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Low Stock Alert */}
        <motion.div variants={item}>
          <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Low Stock Alert
              </CardTitle>
              <Link href="/inventory">
                <Button variant="ghost" size="sm" className="text-xs rounded-xl">
                  Manage
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {dashboardData.lowStockProducts.length === 0 ? (                  <div className="text-center py-8 text-muted-foreground">
                    <Package className="w-12 h-12 mx-auto mb-3 text-emerald-300 dark:text-emerald-500/30" />
                  <p className="text-sm">All products well stocked!</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {dashboardData.lowStockProducts.map((product) => (
                    <div
                      key={product.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-red-50 dark:bg-red-500/10"
                    >
                      <p className="text-sm font-medium">{product.name}</p>
                      <Badge variant="destructive" className="text-xs">
                        {product.stockQuantity} left
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Best Selling Products */}
        <motion.div variants={item}>
          <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl">
            <CardHeader>
              <CardTitle className="text-sm font-medium">
                Best Selling Products
              </CardTitle>
            </CardHeader>
            <CardContent>
              {dashboardData.bestSellingProducts.length === 0 ? (                  <div className="text-center py-8 text-muted-foreground">
                    <ShoppingBag className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-muted-foreground/30" />
                  <p className="text-sm">No sales data yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {dashboardData.bestSellingProducts.map((product, index) => (
                    <div
                      key={product.id}
                      className="flex items-center gap-3"
                    >
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-100 to-pink-100 dark:from-violet-500/20 dark:to-pink-500/20 flex items-center justify-center text-xs font-bold text-violet-600 dark:text-violet-300">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{product.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {product.totalSold} sold
                        </p>
                      </div>
                      <p className="text-sm font-medium">
                        {formatCurrency(product.revenue)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
