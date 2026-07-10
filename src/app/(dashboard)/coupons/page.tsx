"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Ticket, Plus, Percent, IndianRupee, Calendar, Loader2 } from "lucide-react";
import { formatCurrency } from "@/lib/format";

interface Coupon {
  id: string;
  name: string;
  code: string;
  imageUrl: string | null;
  discountType: "fixed" | "percentage";
  discountValue: number;
  minPurchase: number;
  validFrom: string;
  validUntil: string;
  isActive: boolean;
  termsConditions: string | null;
  currentUses: number;
}

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Record<string, any>>({});

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      const res = await fetch("/api/coupons");
      if (res.ok) {
        const data = await res.json();
        setCoupons(data.coupons || []);
      }
    } catch (err) {
      console.error("Failed to fetch coupons:", err);
    } finally {
      setLoading(false);
    }
  };

  const openNewDialog = () => {
    setEditingCoupon(null);
    setForm({
      name: "", code: "", imageUrl: "", discountType: "fixed", discountValue: 0,
      minPurchase: 0, maxUses: 0,
      validFrom: new Date().toISOString().split("T")[0],
      validUntil: "", isActive: true, termsConditions: "",
    });
    setShowDialog(true);
  };

  const openEditDialog = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    setForm({
      ...coupon,
      validFrom: coupon.validFrom?.split("T")[0] || "",
      validUntil: coupon.validUntil?.split("T")[0] || "",
    });
    setShowDialog(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.code || form.discountValue === undefined) {
      toast.error("Name, code, and discount value are required");
      return;
    }
    setSaving(true);
    try {
      if (editingCoupon) {
        const res = await fetch("/api/coupons", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingCoupon.id, ...form }),
        });
        if (res.ok) {
          toast.success("Coupon updated");
          setShowDialog(false);
          fetchCoupons();
        } else {
          const err = await res.json();
          toast.error(err.error || "Failed to update");
        }
      } else {
        const res = await fetch("/api/coupons", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        if (res.ok) {
          toast.success("Coupon created");
          setShowDialog(false);
          fetchCoupons();
        } else {
          const err = await res.json();
          toast.error(err.error || "Failed to create");
        }
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (coupon: Coupon) => {
    try {
      await fetch("/api/coupons", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: coupon.id, isActive: !coupon.isActive }),
      });
      fetchCoupons();
    } catch {}
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this coupon?")) return;
    try {
      const res = await fetch(`/api/coupons?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Coupon deleted");
        fetchCoupons();
      }
    } catch {}
  };

  if (loading) {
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

      {coupons.length === 0 ? (
        <div className="text-center py-16">
          <Ticket className="w-16 h-16 mx-auto mb-4 text-gray-200 dark:text-muted-foreground/30" />
          <p className="text-sm text-muted-foreground">No coupons yet</p>
          <Button onClick={openNewDialog} variant="outline" className="mt-4 rounded-xl">
            <Plus className="w-4 h-4 mr-2" />
            Create your first coupon
          </Button>
        </div>
      ) : (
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
                        Code: <span className="font-bold text-violet-600 dark:text-violet-400">{coupon.code}</span>
                      </p>
                    </div>
                    <Switch checked={coupon.isActive} onCheckedChange={() => toggleActive(coupon)} />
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
                      Used {coupon.currentUses} times
                    </span>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => openEditDialog(coupon)} className="h-7 text-xs rounded-lg">Edit</Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(coupon.id)} className="h-7 text-xs rounded-lg text-red-400 hover:text-red-600">Delete</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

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
              <select value={form.discountType || "fixed"} onChange={(e) => setForm({ ...form, discountType: e.target.value })}
                className="w-full h-10 rounded-xl border border-border bg-background px-3 mt-1 text-sm text-foreground focus:border-ring focus:ring-3 focus:ring-ring/50 outline-none">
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
              <Label>Max Uses (0 = unlimited)</Label>
              <Input type="number" value={form.maxUses || 0} onChange={(e) => setForm({ ...form, maxUses: Number(e.target.value) })}
                className="rounded-xl mt-1" />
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
            <Button onClick={handleSave} disabled={saving} className="rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white">
              {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</> : (editingCoupon ? "Update" : "Create Coupon")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
