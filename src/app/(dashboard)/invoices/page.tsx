"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  FileText,
  Search,
  Printer,
  Share2,
  Eye,
  Download,
  Filter,
  IndianRupee,
  Calendar,
  ArrowUpRight,
} from "lucide-react";
import Link from "next/link";
import { formatCurrency } from "@/lib/format";

interface Invoice {
  id: string;
  invoiceNumber: string;
  customerName: string;
  customerPhone: string;
  grandTotal: number;
  paymentMethod: string;
  createdAt: string;
  itemsCount: number;
}

const DEMO_INVOICES: Invoice[] = [
  { id: "1", invoiceNumber: "INV-000001", customerName: "Priya Sharma", customerPhone: "9876543210", grandTotal: 12500, paymentMethod: "upi", createdAt: "2026-07-08T10:30:00", itemsCount: 3 },
  { id: "2", invoiceNumber: "INV-000002", customerName: "Anjali Patel", customerPhone: "9876543211", grandTotal: 8500, paymentMethod: "card", createdAt: "2026-07-07T15:45:00", itemsCount: 2 },
  { id: "3", invoiceNumber: "INV-000003", customerName: "Walk-in Customer", customerPhone: "", grandTotal: 3200, paymentMethod: "cash", createdAt: "2026-07-06T11:20:00", itemsCount: 1 },
];

const getPaymentColor = (method: string) => {
  const colors: Record<string, string> = {
    cash: "bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    upi: "bg-blue-100 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300",
    card: "bg-purple-100 dark:bg-purple-500/15 text-purple-700 dark:text-purple-300",
    mixed: "bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300",
  };
  return colors[method] || "bg-gray-100 dark:bg-muted text-gray-700 dark:text-muted-foreground";
};

export default function InvoicesPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredInvoices = DEMO_INVOICES.filter((inv) =>
    inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    inv.customerName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handlePrint = (invoice: Invoice) => {
    toast.success(`Printing ${invoice.invoiceNumber}`);
  };

  const handleWhatsApp = (invoice: Invoice) => {
    const text = `*Vibhashi Boutique*
Invoice: ${invoice.invoiceNumber}
Total: ${formatCurrency(invoice.grandTotal)}
Thank you for shopping!`;
    window.open(`https://wa.me/91${invoice.customerPhone}?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-pink-600 bg-clip-text text-transparent">
            Invoices
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            View and manage all invoices
          </p>
        </div>
        <Link href="/billing">
          <Button className="rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white shadow-lg shadow-violet-200 dark:shadow-violet-900/30">
            <FileText className="w-4 h-4 mr-2" />
            New Invoice
          </Button>
        </Link>
      </div>

      <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search invoices by number or customer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 rounded-xl"
            />
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {filteredInvoices.map((invoice, index) => (
          <motion.div
            key={invoice.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl hover:shadow-xl transition-all duration-300 group">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-100 to-pink-100 dark:from-violet-500/20 dark:to-pink-500/20 flex items-center justify-center">
                      <FileText className="w-6 h-6 text-violet-500" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{invoice.invoiceNumber}</h3>
                        <Badge className={getPaymentColor(invoice.paymentMethod)}>
                          {invoice.paymentMethod.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                        <span>{invoice.customerName}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(invoice.createdAt).toLocaleDateString("en-IN")}
                        </span>
                        <span>•</span>
                        <span>{invoice.itemsCount} items</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-lg font-bold bg-gradient-to-r from-violet-600 to-pink-600 bg-clip-text text-transparent">
                        {formatCurrency(invoice.grandTotal)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 opacity-60 md:opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" onClick={() => handlePrint(invoice)} className="h-8 w-8 rounded-lg">
                        <Printer className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleWhatsApp(invoice)} className="h-8 w-8 rounded-lg">
                        <Share2 className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
