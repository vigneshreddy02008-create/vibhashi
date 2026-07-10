"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Ticket, Plus, Percent, IndianRupee, Calendar, Clock, Image } from "lucide-react";
import { formatCurrency } from "@/lib/format";

interface Coupon {
  id: string;
  name: string;
  code: string;
  imageUrl: string;
  discountType: "fixed" | "percentage";
  discountValue: number;
  minPurchase: number;
  validFrom: string;
  validUntil: string;
  isActive: boolean;
  termsConditions: string;
  usageCount: number;
}

const DEMO_COUPONS: Coupon[] = [
  {
    id: "1", name: "₹500 OFF", code: "SAVE500", imageUrl: "",
    discountType: "fixed", discountValue: 500, minPurchase: 5000,
    validFrom: "2026-07-01", validUntil: "2026-07-31", isActive: true,
    termsConditions: "Valid on minimum purchase of ₹5000. Cannot be combined with other offers.", usageCount: 12,
  },
  {
    id: "2", name: "₹1000 OFF", code: "SAVE1000", imageUrl: "",
    discountType: "fixed", discountValue: 1000, minPurchase: 10000,
    validFrom: "2026-07-01", validUntil: "2026-07-31", isActive: true,
    termsConditions: "Valid on minimum purchase of ₹10000. Cannot be combined with other offers.", usageCount: 8,
  },
  {
    id: "3", name: "10% Discount", code: "PERCENT10", imageUrl: "",
    discountType: "percentage", discountValue: 10, minPurchase: 3000,
    validFrom: "2026-07-01", validUntil: "2026-07-31", isActive: false,
    termsConditions: "10% off on minimum purchase of ₹3000.", usageCount: 5,
  },
];

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>(DEMO_COUPONS);
  const [showDialog, setShowDialog] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [form, setForm] = useState<Partial<Coupon>>({});

  const openNewDialog = () => {
    setEditingCoupon(null);
    setForm({
      name: "", code: "", imageUrl: "", discountType: "fixed", discountValue: 0,
      minPurchase: 0, validFrom: new Date().toISOString().split("T")[0],
      validUntil: "", isActive: true, termsConditions: "",
    });
    setShowDialog(true);
  };

  const openEditDialog = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    setForm({ ...coupon });
    setShowDialog(true);
  };

  const handleSave = () => {
    if (!form.name || !form.code || form.discountValue === undefined) {
      toast.error("Name, code, and discount value are required");
      return;
    }
    if (editingCoupon) {
      setCoupons(coupons.map((c) => c.id === editingCoupon.id ? { ...c, ...form } as Coupon : c));
      toast.success("Coupon updated");
    } else {
      const newCoupon: Coupon = {
        ...form as Coupon,
        id: crypto.randomUUID(),
        usageCount: 0,
      };
      setCoupons([...coupons, newCoupon]);
      toast.success("Coupon created");
    }
    setShowDialog(false);
  };

  const toggleActive = (id: string) => {
    setCoupons(coupons.map((c) => c.id === id ? { ...c, isActive: !c.isActive } : c));
  };

  const handleDelete = (id: string) => {
    setCoupons(coupons.filter((c) => c.id !== id));
    toast.success("Coupon deleted");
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
            Coupons
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Create and manage promotional coupons
          </p>
        </div>
        <Button onClick={openNewDialog} className="rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white shadow-lg shadow-violet-200 dark:shadow-violet-900/30">
          <Plus className="w-4 h-4 mr-2" />
          Create Coupon
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {coupons.map((coupon) => (
          <motion.div
            key={coupon.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ y: -2 }}
          >
            <Card className={`border-0 shadow-lg shadow-black/5 rounded-2xl overflow-hidden transition-all duration-300 ${
              !coupon.isActive ? "opacity-60" : ""
            }`}>
              <div className={`h-2 ${
                coupon.discountType === "fixed"
                  ? "bg-gradient-to-r from-emerald-500 to-teal-500"
                  : "bg-gradient-to-r from-violet-500 to-pink-500"
              }`} />
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-lg">{coupon.name}</h3>
                      <Badge variant={coupon.isActive ? "default" : "secondary"}>
                        {coupon.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground font-mono mt-1">
                      Code:                <span className="font-bold text-violet-600 dark:text-violet-400">{coupon.code}</span>
                    </p>
                  </div>
                  <Switch
                    checked={coupon.isActive}
                    onCheckedChange={() => toggleActive(coupon.id)}
                  />
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    {coupon.discountType === "fixed" ? (
                      <IndianRupee className="w-4 h-4 text-muted-foreground" />
                    ) : (
                      <Percent className="w-4 h-4 text-muted-foreground" />
                    )}
                    <span>
                      {coupon.discountType === "fixed"
                        ? formatCurrency(coupon.discountValue) + " OFF"
                        : `${coupon.discountValue}% OFF`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <IndianRupee className="w-4 h-4 text-muted-foreground" />
                    <span>Min. purchase: {formatCurrency(coupon.minPurchase)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span>Valid until: {new Date(coupon.validUntil).toLocaleDateString("en-IN")}</span>
                  </div>
                </div>

                {coupon.termsConditions && (
                  <>
                    <Separator className="my-3" />
                    <p className="text-xs text-muted-foreground">{coupon.termsConditions}</p>
                  </>
                )}

                <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100 dark:border-border">
                  <span className="text-xs text-muted-foreground">
                    Used {coupon.usageCount} times
                  </span>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm" onClick={() => openEditDialog(coupon)} className="h-7 text-xs rounded-lg">
                      Edit
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(coupon.id)} className="h-7 text-xs rounded-lg text-red-400 hover:text-red-600">
                      Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-lg rounded-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              {editingCoupon ? "Edit Coupon" : "Create New Coupon"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label>Coupon Name *</Label>
              <Input value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. ₹500 OFF" className="rounded-xl mt-1" />
            </div>
            <div className="col-span-2">
              <Label>Coupon Code *</Label>
              <Input value={form.code || ""} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="e.g. SAVE500" className="rounded-xl mt-1 font-mono" />
            </div>
            <div>
              <Label>Discount Type</Label>
              <select value={form.discountType || "fixed"} onChange={(e) => setForm({ ...form, discountType: e.target.value as "fixed" | "percentage" })}
                className="w-full h-10 rounded-xl border border-gray-200 dark:border-border bg-white dark:bg-card px-3 mt-1">
                <option value="fixed">Fixed Amount (₹)</option>
                <option value="percentage">Percentage (%)</option>
              </select>
            </div>
            <div>
              <Label>Discount Value *</Label>
              <Input type="number" value={form.discountValue || ""} onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })}
                className="rounded-xl mt-1" />
            </div>
            <div>
              <Label>Minimum Purchase (₹)</Label>
              <Input type="number" value={form.minPurchase || 0} onChange={(e) => setForm({ ...form, minPurchase: Number(e.target.value) })}
                className="rounded-xl mt-1" />
            </div>
            <div>
              <Label>Coupon Image</Label>
              <Input type="text" value={form.imageUrl || ""} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="Image URL" className="rounded-xl mt-1" />
            </div>
            <div>
              <Label>Valid From</Label>
              <Input type="date" value={form.validFrom || ""} onChange={(e) => setForm({ ...form, validFrom: e.target.value })}
                className="rounded-xl mt-1" />
            </div>
            <div>
              <Label>Valid Until</Label>
              <Input type="date" value={form.validUntil || ""} onChange={(e) => setForm({ ...form, validUntil: e.target.value })}
                className="rounded-xl mt-1" />
            </div>
            <div className="col-span-2">
              <Label>Terms & Conditions</Label>
              <textarea value={form.termsConditions || ""} onChange={(e) => setForm({ ...form, termsConditions: e.target.value })}
                className="w-full h-20 rounded-xl border border-border bg-background px-3 py-2 mt-1 text-sm resize-none text-foreground placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/50 outline-none" />
            </div>
            <div className="col-span-2 flex items-center gap-2">
              <Switch checked={form.isActive ?? true} onCheckedChange={(checked) => setForm({ ...form, isActive: checked })} />
              <Label>Active</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)} className="rounded-xl">Cancel</Button>
            <Button onClick={handleSave} className="rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white">
              {editingCoupon ? "Update" : "Create Coupon"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
