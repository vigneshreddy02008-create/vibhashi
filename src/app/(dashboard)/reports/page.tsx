"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  TrendingUp,
  IndianRupee,
  ShoppingBag,
  Users,
  BarChart3,
  Download,
  Calendar,
  FileText,
  Ticket,
  Package,
  ArrowUpRight,
  Store,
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
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";

const monthlySales = [
  { month: "Jan", sales: 185000, profit: 52000, quickSales: 45000 },
  { month: "Feb", sales: 210000, profit: 61000, quickSales: 52000 },
  { month: "Mar", sales: 195000, profit: 58000, quickSales: 48000 },
  { month: "Apr", sales: 240000, profit: 72000, quickSales: 85000 },
  { month: "May", sales: 225000, profit: 68000, quickSales: 72000 },
  { month: "Jun", sales: 285000, profit: 85000, quickSales: 110000 },
];

const categorySales = [
  { name: "Sarees", value: 40 },
  { name: "Lehengas", value: 20 },
  { name: "Kurtis", value: 12 },
  { name: "Dupattas", value: 8 },
  { name: "Quick Bill", value: 20 },
];

const COLORS = ["#8B5CF6", "#EC4899", "#F59E0B", "#10B981", "#6366F1"];

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState("month");

  const stats = [
    { label: "Total Revenue", value: formatCurrency(1340000), change: "+12.5%", icon: IndianRupee, bgClass: "bg-violet-50", iconClass: "text-violet-500" },
    { label: "Total Profit", value: formatCurrency(396000), change: "+15.2%", icon: TrendingUp, bgClass: "bg-emerald-50", iconClass: "text-emerald-500" },
    { label: "Total Orders", value: "847", change: "+8.3%", icon: ShoppingBag, bgClass: "bg-pink-50", iconClass: "text-pink-500" },
    { label: "Quick Bill Sales", value: formatCurrency(412000), change: "+22.5%", icon: TrendingUp, bgClass: "bg-indigo-50", iconClass: "text-indigo-500" },
    { label: "Avg Order Value", value: formatCurrency(1582), change: "+5.1%", icon: IndianRupee, bgClass: "bg-amber-50", iconClass: "text-amber-500" },
  ];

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
            Analytics and business insights
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select value={dateRange} onChange={(e) => setDateRange(e.target.value)}
            className="h-9 rounded-xl border border-gray-200 dark:border-border bg-white dark:bg-card px-3 text-sm">
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
          </select>
          <Button variant="outline" className="rounded-xl" onClick={() => toast.success("Report exported")}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {stats.map((stat) => {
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
                <div className="flex items-center gap-1 mt-3 text-xs text-emerald-600">
                  <ArrowUpRight className="w-3 h-3" />
                  <span>{stat.change} vs last period</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Monthly Sales Chart */}
        <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Monthly Sales & Profit</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">                <BarChart data={monthlySales}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" className="dark:opacity-20" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }}
                  />
                  <Bar dataKey="sales" fill="#8B5CF6" radius={[6, 6, 0, 0]} name="Inventory Sales" />
                  <Bar dataKey="quickSales" fill="#6366F1" radius={[6, 6, 0, 0]} name="Quick Bill Sales" />
                  <Bar dataKey="profit" fill="#10B981" radius={[6, 6, 0, 0]} name="Profit" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Category Distribution */}
        <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Sales by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categorySales}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categorySales.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-4 mt-4">
                {categorySales.map((item, index) => (
                  <div key={item.name} className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                    <span className="text-xs text-muted-foreground">{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl hover:shadow-xl transition-all cursor-pointer">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-violet-50 dark:bg-violet-500/10 flex items-center justify-center">
              <Users className="w-6 h-6 text-violet-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">New Customers</p>
              <p className="text-xl font-bold">48</p>
              <p className="text-[10px] text-emerald-600">+18% this month</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl hover:shadow-xl transition-all cursor-pointer">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-pink-50 dark:bg-pink-500/10 flex items-center justify-center">
              <Ticket className="w-6 h-6 text-pink-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Coupons Used</p>
              <p className="text-xl font-bold">34</p>
              <p className="text-[10px] text-emerald-600">+8% this month</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl hover:shadow-xl transition-all cursor-pointer">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center">
              <Package className="w-6 h-6 text-amber-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Products Sold</p>
              <p className="text-xl font-bold">1,247</p>
              <p className="text-[10px] text-emerald-600">+12% this month</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl hover:shadow-xl transition-all cursor-pointer">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
              <FileText className="w-6 h-6 text-emerald-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Avg Invoice Value</p>
              <p className="text-xl font-bold">{formatCurrency(1582)}</p>
              <p className="text-[10px] text-emerald-600">+5% this month</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
