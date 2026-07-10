"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  Settings,
  Store,
  Image,
  FileText,
  Receipt,
  Bell,
  Printer,
  Save,
  Upload,
  IndianRupee,
} from "lucide-react";

export default function SettingsPage() {
  const [business, setBusiness] = useState({
    businessName: "Vibhashi Boutique",
    address: "123, Fashion Street, Boutique Lane, Mumbai - 400001",
    phone: "+91 98765 43210",
    email: "info@vibhashi.com",
    gstNumber: "27ABCDE1234F1Z5",
    logoUrl: "",
  });

  const [invoiceSettings, setInvoiceSettings] = useState({
    invoicePrefix: "INV",
    invoiceNextNumber: 4,
    taxRate: 18,
    currency: "₹",
    enableGst: true,
    enableCoupons: true,
    thermalPrinterEnabled: false,
    lowStockThreshold: 10,
  });

  const handleSave = () => {
    toast.success("Settings saved successfully!");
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
            Settings
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Configure your boutique settings
          </p>
        </div>
        <Button onClick={handleSave} className="rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white shadow-lg shadow-violet-200 dark:shadow-violet-900/30">
          <Save className="w-4 h-4 mr-2" />
          Save Changes
        </Button>
      </div>

      <Tabs defaultValue="business" className="space-y-6">
        <TabsList className="rounded-xl bg-white dark:bg-card border border-gray-100 dark:border-border p-1">
          <TabsTrigger value="business" className="rounded-lg data-[state=active]:bg-violet-50 dark:data-[state=active]:bg-violet-500/20 data-[state=active]:text-violet-700 dark:data-[state=active]:text-violet-300">
            <Store className="w-4 h-4 mr-2" />
            Business
          </TabsTrigger>
          <TabsTrigger value="invoice" className="rounded-lg data-[state=active]:bg-violet-50 dark:data-[state=active]:bg-violet-500/20 data-[state=active]:text-violet-700 dark:data-[state=active]:text-violet-300">
            <Receipt className="w-4 h-4 mr-2" />
            Invoice
          </TabsTrigger>
          <TabsTrigger value="notifications" className="rounded-lg data-[state=active]:bg-violet-50 dark:data-[state=active]:bg-violet-500/20 data-[state=active]:text-violet-700 dark:data-[state=active]:text-violet-300">
            <Bell className="w-4 h-4 mr-2" />
            Alerts
          </TabsTrigger>
        </TabsList>

        {/* Business Details */}
        <TabsContent value="business">
          <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Business Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Logo Upload */}
              <div className="flex items-center gap-6">
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-violet-100 to-pink-100 dark:from-violet-500/20 dark:to-pink-500/20 flex items-center justify-center border-2 border-dashed border-gray-300 dark:border-border">
                  {business.logoUrl ? (
                    <img src={business.logoUrl} alt="Logo" className="w-full h-full object-cover rounded-2xl" />
                  ) : (
                    <div className="text-center">
                      <Image className="w-8 h-8 text-gray-400 dark:text-muted-foreground/60 mx-auto" />
                      <p className="text-[10px] text-gray-400 dark:text-muted-foreground/60 mt-1">Logo</p>
                    </div>
                  )}
                </div>
                <div>
                  <Button variant="outline" className="rounded-xl">
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Logo
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2">
                    Recommended: 512x512px, PNG or JPG
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label>Business Name</Label>
                  <Input value={business.businessName}
                    onChange={(e) => setBusiness({ ...business, businessName: e.target.value })}
                    className="rounded-xl mt-1" />
                </div>
                <div className="col-span-2">
                  <Label>Address</Label>
                  <textarea value={business.address}
                    onChange={(e) => setBusiness({ ...business, address: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 mt-1 text-sm resize-none h-20 text-foreground placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/50 outline-none" />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input value={business.phone}
                    onChange={(e) => setBusiness({ ...business, phone: e.target.value })}
                    className="rounded-xl mt-1" />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input value={business.email}
                    onChange={(e) => setBusiness({ ...business, email: e.target.value })}
                    className="rounded-xl mt-1" />
                </div>
                <div>
                  <Label>GST Number</Label>
                  <Input value={business.gstNumber}
                    onChange={(e) => setBusiness({ ...business, gstNumber: e.target.value })}
                    className="rounded-xl mt-1" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Invoice Settings */}
        <TabsContent value="invoice">
          <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Invoice Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Invoice Prefix</Label>
                  <Input value={invoiceSettings.invoicePrefix}
                    onChange={(e) => setInvoiceSettings({ ...invoiceSettings, invoicePrefix: e.target.value })}
                    className="rounded-xl mt-1 font-mono" />
                </div>
                <div>
                  <Label>Next Invoice Number</Label>
                  <Input type="number" value={invoiceSettings.invoiceNextNumber}
                    onChange={(e) => setInvoiceSettings({ ...invoiceSettings, invoiceNextNumber: Number(e.target.value) })}
                    className="rounded-xl mt-1" />
                </div>
                <div>
                  <Label>Default Tax Rate (%)</Label>
                  <Input type="number" value={invoiceSettings.taxRate}
                    onChange={(e) => setInvoiceSettings({ ...invoiceSettings, taxRate: Number(e.target.value) })}
                    className="rounded-xl mt-1" />
                </div>
                <div>
                  <Label>Currency Symbol</Label>
                  <Input value={invoiceSettings.currency}
                    onChange={(e) => setInvoiceSettings({ ...invoiceSettings, currency: e.target.value })}
                    className="rounded-xl mt-1" />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm font-medium">Enable GST</Label>
                    <p className="text-xs text-muted-foreground">Show GST options during billing</p>
                  </div>
                  <Switch checked={invoiceSettings.enableGst}
                    onCheckedChange={(checked) => setInvoiceSettings({ ...invoiceSettings, enableGst: checked })} />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm font-medium">Enable Coupons</Label>
                    <p className="text-xs text-muted-foreground">Allow coupon usage during billing</p>
                  </div>
                  <Switch checked={invoiceSettings.enableCoupons}
                    onCheckedChange={(checked) => setInvoiceSettings({ ...invoiceSettings, enableCoupons: checked })} />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm font-medium">Thermal Printer Support</Label>
                    <p className="text-xs text-muted-foreground">Enable thermal printer for receipts</p>
                  </div>
                  <Switch checked={invoiceSettings.thermalPrinterEnabled}
                    onCheckedChange={(checked) => setInvoiceSettings({ ...invoiceSettings, thermalPrinterEnabled: checked })} />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Alerts */}
        <TabsContent value="notifications">
          <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Alert Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label>Low Stock Threshold</Label>
                <Input type="number" value={invoiceSettings.lowStockThreshold}
                  onChange={(e) => setInvoiceSettings({ ...invoiceSettings, lowStockThreshold: Number(e.target.value) })}
                  className="rounded-xl mt-1 w-32" />
                <p className="text-xs text-muted-foreground mt-1">
                  Products with stock below this number will be flagged as low stock
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
