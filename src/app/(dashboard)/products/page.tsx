"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  ShoppingBag,
  Plus,
  Search,
  Edit3,
  Trash2,
  Barcode,
  Package,
  IndianRupee,
  Image,
} from "lucide-react";
import { formatCurrency } from "@/lib/format";

interface Product {
  id: string;
  name: string;
  category: string;
  barcode: string;
  sku: string;
  sellingPrice: number;
  purchasePrice: number;
  stockQuantity: number;
  fabric: string;
  color: string;
  supplier: string;
  lowStockLevel: number;
}

const DEMO_PRODUCTS: Product[] = [
  { id: "1", name: "Banarasi Silk Saree", category: "Sarees", barcode: "BAR001", sku: "SKU001", sellingPrice: 4500, purchasePrice: 3200, stockQuantity: 15, fabric: "Silk", color: "Red", supplier: "Banaras Handloom", lowStockLevel: 5 },
  { id: "2", name: "Kanjivaram Silk Saree", category: "Sarees", barcode: "BAR002", sku: "SKU002", sellingPrice: 8500, purchasePrice: 6000, stockQuantity: 8, fabric: "Silk", color: "Green", supplier: "Kanchipuram Weavers", lowStockLevel: 3 },
  { id: "3", name: "Cotton Printed Saree", category: "Sarees", barcode: "BAR003", sku: "SKU003", sellingPrice: 1200, purchasePrice: 800, stockQuantity: 30, fabric: "Cotton", color: "Blue", supplier: "Cotton Craft", lowStockLevel: 10 },
];

const CATEGORIES = ["Sarees", "Lehengas", "Kurtis", "Dupattas", "Blouses", "Accessories"];

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>(DEMO_PRODUCTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [showDialog, setShowDialog] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<Partial<Product>>({});

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.barcode.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openNewDialog = () => {
    setEditingProduct(null);
    setForm({
      name: "", category: "Sarees", barcode: "", sku: "",
      sellingPrice: 0, purchasePrice: 0, stockQuantity: 0,
      fabric: "", color: "", supplier: "", lowStockLevel: 5,
    });
    setShowDialog(true);
  };

  const openEditDialog = (product: Product) => {
    setEditingProduct(product);
    setForm({ ...product });
    setShowDialog(true);
  };

  const handleSave = () => {
    if (!form.name) {
      toast.error("Product name is required");
      return;
    }
    if (editingProduct) {
      setProducts(products.map((p) => (p.id === editingProduct.id ? { ...p, ...form } as Product : p)));
      toast.success("Product updated");
    } else {
      const newProduct: Product = {
        ...form as Product,
        id: crypto.randomUUID(),
      };
      setProducts([...products, newProduct]);
      toast.success("Product added");
    }
    setShowDialog(false);
  };

  const handleDelete = (id: string) => {
    setProducts(products.filter((p) => p.id !== id));
    toast.success("Product deleted");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-pink-600 bg-clip-text text-transparent">
            Products
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your boutique inventory
          </p>
        </div>
        <Button onClick={openNewDialog} className="rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white shadow-lg shadow-violet-200 dark:shadow-violet-900/30">
          <Plus className="w-4 h-4 mr-2" />
          Add Product
        </Button>
      </div>

      {/* Search */}
      <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search products by name, barcode, or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 rounded-xl"
            />
          </div>
        </CardContent>
      </Card>

      {/* Products Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredProducts.map((product) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ y: -2 }}
            className="group"
          >
            <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300">
              <div className="h-2 bg-gradient-to-r from-violet-500 to-pink-500" />
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-base truncate">{product.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary" className="text-[10px] bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300">
                        {product.category}
                      </Badge>
                      {product.stockQuantity <= product.lowStockLevel && (
                        <Badge variant="destructive" className="text-[10px]">
                          Low Stock
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-60 md:opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" onClick={() => openEditDialog(product)} className="h-8 w-8 rounded-lg">
                      <Edit3 className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(product.id)} className="h-8 w-8 rounded-lg text-red-400 hover:text-red-600 dark:hover:text-red-400">
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                  <div className="flex items-center gap-1.5">
                    <IndianRupee className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="font-medium">{formatCurrency(product.sellingPrice)}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5 text-muted-foreground" />
                    <span>Stock: {product.stockQuantity}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {product.fabric && (
                    <Badge variant="outline" className="text-[10px]">{product.fabric}</Badge>
                  )}
                  {product.color && (
                    <Badge variant="outline" className="text-[10px]">{product.color}</Badge>
                  )}
                </div>

                {product.barcode && (
                  <div className="mt-3 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                    <Barcode className="w-3 h-3" />
                    {product.barcode}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Product Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-lg rounded-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              {editingProduct ? "Edit Product" : "Add New Product"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label>Product Name *</Label>
              <Input value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl mt-1" />
            </div>
            <div>
              <Label>Category</Label>
              <select value={form.category || "Sarees"} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full h-10 rounded-xl border border-gray-200 dark:border-border bg-white dark:bg-card px-3 mt-1">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <Label>Barcode</Label>
              <Input value={form.barcode || ""} onChange={(e) => setForm({ ...form, barcode: e.target.value })} className="rounded-xl mt-1" />
            </div>
            <div>
              <Label>SKU</Label>
              <Input value={form.sku || ""} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="rounded-xl mt-1" />
            </div>
            <div>
              <Label>Supplier</Label>
              <Input value={form.supplier || ""} onChange={(e) => setForm({ ...form, supplier: e.target.value })} className="rounded-xl mt-1" />
            </div>
            <div>
              <Label>Fabric</Label>
              <Input value={form.fabric || ""} onChange={(e) => setForm({ ...form, fabric: e.target.value })} className="rounded-xl mt-1" />
            </div>
            <div>
              <Label>Color</Label>
              <Input value={form.color || ""} onChange={(e) => setForm({ ...form, color: e.target.value })} className="rounded-xl mt-1" />
            </div>
            <div>
              <Label>Selling Price (₹)</Label>
              <Input type="number" value={form.sellingPrice || 0} onChange={(e) => setForm({ ...form, sellingPrice: Number(e.target.value) })} className="rounded-xl mt-1" />
            </div>
            <div>
              <Label>Purchase Price (₹)</Label>
              <Input type="number" value={form.purchasePrice || 0} onChange={(e) => setForm({ ...form, purchasePrice: Number(e.target.value) })} className="rounded-xl mt-1" />
            </div>
            <div>
              <Label>Stock Quantity</Label>
              <Input type="number" value={form.stockQuantity || 0} onChange={(e) => setForm({ ...form, stockQuantity: Number(e.target.value) })} className="rounded-xl mt-1" />
            </div>
            <div>
              <Label>Low Stock Alert Level</Label>
              <Input type="number" value={form.lowStockLevel || 5} onChange={(e) => setForm({ ...form, lowStockLevel: Number(e.target.value) })} className="rounded-xl mt-1" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)} className="rounded-xl">Cancel</Button>
            <Button onClick={handleSave} className="rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white">
              {editingProduct ? "Update" : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
