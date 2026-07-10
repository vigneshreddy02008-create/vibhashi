"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import {
  TrendingUp,
  IndianRupee,
  ShoppingBag,
  Users,
  Download,
  BarChart3,
  Ticket,
  Package,
  FileText,
  Loader2,
} from "lucide-react";
import { formatCurrency } from "@/lib/format";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface ReportStats {
  totalRevenue: number;
  totalProfit: number;
  totalOrders: number;
  totalItemsSold: number;
  avgOrderValue: number;
  couponUsage: number;
  productsSold: number;
  totalCustomers: number;
  totalProducts: number;
  newCustomersThisMonth: number;
}

interface MonthlySales {
  month: string;
  sales: number;
  profit: number;
  quickSales: number;
}

export default function ReportsPage() {
  const [stats, setStats] = useState<ReportStats | null>(null);
  const [monthlySales, setMonthlySales] = useState<MonthlySales[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const res = await fetch("/api/reports");
      if (res.ok) {
        const data = await res.json();
        setStats(data.stats);
        setMonthlySales(data.monthlySales || []);
      }
    } catch (err) {
      console.error("Failed to fetch reports:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (!stats) return;
    const csv = [
      "Metric,Value",
      `Total Revenue,${stats.totalRevenue}`,
      `Total Profit,${stats.totalProfit}`,
      `Total Orders,${stats.totalOrders}`,
      `Avg Order Value,${stats.avgOrderValue}`,
      `Products Sold,${stats.productsSold}`,
      `Coupons Used,${stats.couponUsage}`,
      `Total Customers,${stats.totalCustomers}`,
      `New Customers (Month),${stats.newCustomersThisMonth}`,
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vibhashi-report-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Report exported");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
      </div>
    );
  }

  const statCards = stats ? [
    { label: "Total Revenue", value: formatCurrency(stats.totalRevenue), icon: IndianRupee, bgClass: "bg-violet-50", iconClass: "text-violet-500", change: null },
    { label: "Total Profit", value: formatCurrency(stats.totalProfit), icon: TrendingUp, bgClass: "bg-emerald-50", iconClass: "text-emerald-500", change: null },
    { label: "Total Orders", value: stats.totalOrders.toString(), icon: ShoppingBag, bgClass: "bg-pink-50", iconClass: "text-pink-500", change: null },
    { label: "Quick Bill Sales", value: formatCurrency(0), icon: BarChart3, bgClass: "bg-indigo-50", iconClass: "text-indigo-500", change: null },
    { label: "Avg Order Value", value: formatCurrency(stats.avgOrderValue), icon: IndianRupee, bgClass: "bg-amber-50", iconClass: "text-amber-500", change: null },
  ] : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-pink-600 bg-clip-text text-transparent">
            Reports
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Analytics and business insights from real data
          </p>
        </div>
        <Button variant="outline" className="rounded-xl" onClick={handleExport}>
          <Download className="w-4 h-4 mr-2" />
          Export CSV
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="border-0 shadow-lg shadow-black/5 rounded-2xl">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-2xl font-bold mt-1">{stat.value}</p>
                  </div>
                  <div className={`w-10 h-10 rounded-xl ${stat.bgClass} flex items-center justify-center`}>
                    <Icon className={`w-5 h-5 ${stat.iconClass}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Monthly Sales Chart */}
      {monthlySales.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl">
            <CardHeader>
              <CardTitle className="text-sm font-medium">Monthly Sales & Profit</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlySales}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" className="dark:opacity-20" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }} />
                    <Bar dataKey="sales" fill="#8B5CF6" radius={[6, 6, 0, 0]} name="Sales" />
                    <Bar dataKey="profit" fill="#10B981" radius={[6, 6, 0, 0]} name="Profit" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Summary Cards */}
          <div className="grid gap-4 grid-cols-2 content-start">
            <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-violet-50 dark:bg-violet-500/10 flex items-center justify-center">
                  <Users className="w-6 h-6 text-violet-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">New Customers</p>
                  <p className="text-xl font-bold">{stats?.newCustomersThisMonth || 0}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-pink-50 dark:bg-pink-500/10 flex items-center justify-center">
                  <Ticket className="w-6 h-6 text-pink-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Coupons Used</p>
                  <p className="text-xl font-bold">{stats?.couponUsage || 0}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center">
                  <Package className="w-6 h-6 text-amber-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Products Sold</p>
                  <p className="text-xl font-bold">{stats?.productsSold || 0}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-emerald-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Avg Invoice</p>
                  <p className="text-xl font-bold">{formatCurrency(stats?.avgOrderValue || 0)}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {!stats && (
        <div className="text-center py-16">
          <BarChart3 className="w-16 h-16 mx-auto mb-4 text-gray-200 dark:text-muted-foreground/30" />
          <p className="text-sm text-muted-foreground">No report data available yet</p>
        </div>
      )}
    </motion.div>
  );
}
