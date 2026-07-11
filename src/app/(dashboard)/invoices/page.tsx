"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  FileText,
  Search,
  Printer,
  Share2,
  Download,
  Calendar,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { formatCurrency } from "@/lib/format";
import { useFetch } from "@/lib/use-fetch";

interface Invoice {
  id: string;
  invoiceNumber: string;
  customerName: string;
  customerPhone: string;
  grandTotal: number;
  paymentMethod: string;
  createdAt: string;
  items?: Array<{ id: string }>;
}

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
  const { data: resp, isLoading } = useFetch<{ invoices: Invoice[] }>("/api/invoices");
  const invoices = resp?.invoices || [];
  const [searchQuery, setSearchQuery] = useState("");

  const filteredInvoices = invoices.filter((inv) =>
    inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    inv.customerName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handlePrint = (invoice: Invoice) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`
      <html><head><title>${invoice.invoiceNumber}</title>
      <style>body{font-family:'Georgia','Times New Roman',serif;padding:40px;max-width:700px;margin:auto}
      .brand{text-align:center;margin-bottom:20px}
      .brand-v{font-family:'Georgia','Times New Roman',serif;font-size:22px;font-weight:bold;font-style:italic;color:#7c3aed;display:inline}
      .brand-rest{font-family:'Georgia','Times New Roman',serif;font-size:13px;font-weight:300;text-transform:uppercase;letter-spacing:3px;color:#7c3aed;display:inline}
      .tagline{font-size:8px;color:#999;letter-spacing:3px;margin-top:3px}
      .tagline-line{display:inline-block;width:12px;height:0;border-top:1px solid #ccc;vertical-align:middle;margin:0 6px}
      table{width:100%;border-collapse:collapse;margin-top:20px;font-family:sans-serif}
      th,td{padding:8px 12px;border-bottom:1px solid #eee;text-align:left}
      th{background:#f5f3ff;color:#6d28d9;font-size:12px}
      .total{font-size:18px;font-weight:bold;color:#7c3aed;text-align:right;margin-top:20px}
      .footer{text-align:center;color:#888;margin-top:40px;font-size:12px}
      </style></head><body>
      <div class="brand">
        <span class="brand-v">V</span><span class="brand-rest">IBHASHI</span>
        <div class="tagline"><span class="tagline-line"></span>GRACE IN EVERY DRAPE<span class="tagline-line"></span></div>
      </div>
      <p style="text-align:center;color:#666">Invoice #${invoice.invoiceNumber}</p>
      <p style="text-align:center;color:#666">${new Date(invoice.createdAt).toLocaleDateString("en-IN")}</p>
      <p><strong>Customer:</strong> ${invoice.customerName} ${invoice.customerPhone ? `| ${invoice.customerPhone}` : ""}</p>
      <div class="total">Grand Total: ${formatCurrency(invoice.grandTotal)}</div>
      <p style="text-align:center"><strong>Payment:</strong> ${invoice.paymentMethod.toUpperCase()}</p>
      <div class="footer">✨ Thank you for shopping with us! ✨</div>
      </body></html>`);
    printWindow.document.close();
    printWindow.print();
  };

  const handleWhatsApp = (invoice: Invoice) => {
    const text = `*Vibhashi Boutique*\nInvoice: ${invoice.invoiceNumber}\nTotal: ${formatCurrency(invoice.grandTotal)}\nThank you for shopping!`;
    const phone = invoice.customerPhone || "";
    const url = phone
      ? `https://wa.me/91${phone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  const handleDownloadPDF = async (invoice: Invoice) => {
    try {
      const res = await fetch(`/api/invoice-pdf/${invoice.id}`);
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `Invoice-${invoice.invoiceNumber}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        handlePrint(invoice);
      }
    } catch {
      handlePrint(invoice);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
      </div>
    );
  }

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

      {invoices.length === 0 ? (
        <div className="text-center py-16">
          <FileText className="w-16 h-16 mx-auto mb-4 text-gray-200 dark:text-muted-foreground/30" />
          <p className="text-sm text-muted-foreground">No invoices yet</p>
          <Link href="/billing">
            <Button variant="outline" className="mt-4 rounded-xl">Create your first invoice</Button>
          </Link>
        </div>
      ) : (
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
                          <span>{invoice.items?.length || 0} items</span>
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
                        <Button variant="ghost" size="icon" onClick={() => handlePrint(invoice)} className="h-8 w-8 rounded-lg" title="Print">
                          <Printer className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleWhatsApp(invoice)} className="h-8 w-8 rounded-lg" title="Share on WhatsApp">
                          <Share2 className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDownloadPDF(invoice)} className="h-8 w-8 rounded-lg" title="Download PDF">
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
      )}
    </motion.div>
  );
}
