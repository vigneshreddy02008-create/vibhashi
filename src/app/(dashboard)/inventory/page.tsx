"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  Package,
  Plus,
  AlertTriangle,
  IndianRupee,
  Search,
  ShoppingCart,
  Loader2,
} from "lucide-react";
import { formatCurrency } from "@/lib/format";

interface Product {
  id: string;
  name: string;
  stockQuantity: number;
  lowStockLevel: number;
  purchasePrice: number;
  sellingPrice: number;
  category: { name: string } | null;
}

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showPurchaseDialog, setShowPurchaseDialog] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [purchaseForm, setPurchaseForm] = useState({ quantity: 1, unitPrice: 0, supplier: "" });
  const [purchasing, setPurchasing] = useState(false);

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const res = await fetch("/api/products?all=true");
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
      }
    } catch (err) {
      console.error("Failed to fetch inventory:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredInventory = products.filter((item) =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (item.category?.name || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const lowStockItems = products.filter((item) => item.stockQuantity <= item.lowStockLevel);

  const openPurchase = (product: Product) => {
    setSelectedProduct(product);
    setPurchaseForm({ quantity: 1, unitPrice: product.purchasePrice, supplier: "" });
    setShowPurchaseDialog(true);
  };

  const handlePurchase = async () => {
    if (!selectedProduct) return;
    setPurchasing(true);
    try {
      const res = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: selectedProduct.id,
          quantity: purchaseForm.quantity,
          unitPrice: purchaseForm.unitPrice,
          supplier: purchaseForm.supplier,
          notes: `Purchased ${purchaseForm.quantity} units`,
        }),
      });
      if (res.ok) {
        toast.success(`Purchased ${purchaseForm.quantity} units`);
        setShowPurchaseDialog(false);
        fetchInventory();
      } else {
        const err = await res.json();
        toast.error(err.error || "Failed to purchase");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setPurchasing(false);
    }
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
            Inventory
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track stock levels and manage purchases
          </p>
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl bg-gradient-to-r from-amber-50 to-red-50 dark:from-amber-500/5 dark:to-red-500/5 border-l-4 border-l-amber-500">
          <CardContent className="p-4 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                {lowStockItems.length} product(s) are low on stock
              </p>
              <div className="flex flex-wrap gap-2 mt-1">
                {lowStockItems.map((item) => (
                  <Badge key={item.id} variant="outline" className="text-xs bg-white dark:bg-card">
                    {item.name}: {item.stockQuantity} left
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search */}
      <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search inventory..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 rounded-xl"
            />
          </div>
        </CardContent>
      </Card>

      {products.length === 0 ? (
        <div className="text-center py-16">
          <Package className="w-16 h-16 mx-auto mb-4 text-gray-200 dark:text-muted-foreground/30" />
          <p className="text-sm text-muted-foreground">No inventory items</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredInventory.map((item) => (
            <motion.div key={item.id}>
              <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        item.stockQuantity <= item.lowStockLevel
                          ? "bg-red-50 dark:bg-red-500/10"
                          : "bg-emerald-50 dark:bg-emerald-500/10"
                      }`}>
                        <Package className={`w-6 h-6 ${
                          item.stockQuantity <= item.lowStockLevel
                          ? "text-red-500 dark:text-red-400"
                          : "text-emerald-500 dark:text-emerald-400"
                        }`} />
                      </div>
                      <div>
                        <h3 className="font-semibold">{item.name}</h3>
                        {item.category && (
                          <Badge variant="secondary" className="text-[10px] mt-1">
                            {item.category.name}
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-center">
                        <p className={`text-lg font-bold ${
                          item.stockQuantity <= item.lowStockLevel
                          ? "text-red-500 dark:text-red-400"
                          : "text-emerald-600 dark:text-emerald-400"
                        }`}>
                          {item.stockQuantity}
                        </p>
                        <p className="text-[10px] text-muted-foreground">In Stock</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">{formatCurrency(item.sellingPrice)}</p>
                        <p className="text-[10px] text-muted-foreground">Selling Price</p>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => openPurchase(item)} className="rounded-lg text-xs">
                        <ShoppingCart className="w-3.5 h-3.5 mr-1" />
                        Purchase
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Purchase Dialog */}
      <Dialog open={showPurchaseDialog} onOpenChange={setShowPurchaseDialog}>
        <DialogContent className="sm:max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              Purchase Stock - {selectedProduct?.name}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Quantity</Label>
              <Input type="number" value={purchaseForm.quantity}
                onChange={(e) => setPurchaseForm({ ...purchaseForm, quantity: Number(e.target.value) })}
                className="rounded-xl mt-1" min={1} />
            </div>
            <div>
              <Label>Unit Price (₹)</Label>
              <Input type="number" value={purchaseForm.unitPrice}
                onChange={(e) => setPurchaseForm({ ...purchaseForm, unitPrice: Number(e.target.value) })}
                className="rounded-xl mt-1" />
            </div>
            <div>
              <Label>Supplier</Label>
              <Input value={purchaseForm.supplier}
                onChange={(e) => setPurchaseForm({ ...purchaseForm, supplier: e.target.value })}
                className="rounded-xl mt-1" placeholder="Supplier name" />
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Total Cost</span>
              <span className="font-bold text-lg">
                {formatCurrency(purchaseForm.quantity * purchaseForm.unitPrice)}
              </span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPurchaseDialog(false)} className="rounded-xl">Cancel</Button>
            <Button onClick={handlePurchase} disabled={purchasing} className="rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 text-white">
              {purchasing ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Purchasing...</> : "Complete Purchase"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
