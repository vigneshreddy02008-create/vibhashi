"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";

import { toast } from "sonner";
import {
  Search,
  Plus,
  Minus,
  Trash2,
  Receipt,
  Printer,
  Share2,
  FileText,
  Barcode,
  IndianRupee,
  User,
  CreditCard,
  Smartphone,
  Wallet,
  Banknote,
  Ticket,
  Loader2,
  ShoppingBag,
  X,
  Check,
  Sparkles,
  Download,
  Mail,
} from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { generatePDF } from "@/lib/invoice";
import { QRCodeSVG } from "qrcode.react";

// ======== Types ========
interface InvoiceItem {
  id: string;
  productId: string | null;
  productName: string;
  category: string;
  designNumber: string;
  color: string;
  fabric: string;
  quantity: number;
  price: number;
  purchasePrice: number;
  discountType: "percentage" | "fixed" | null;
  discountValue: number;
  discountAmount: number;
  gstRate: number;
  gstAmount: number;
  total: number;
  notes: string;
  saveToInventory: boolean;
  isQuickItem: boolean;
}

interface Product {
  id: string;
  name: string;
  barcode: string | null;
  sellingPrice: number;
  stockQuantity: number;
  fabric: string | null;
  color: string | null;
  category: string | null;
}

interface Customer {
  id: string;
  name: string;
  phone: string;
}

interface Coupon {
  id: string;
  name: string;
  code: string;
  imageUrl: string | null;
  discountType: "fixed" | "percentage";
  discountValue: number;
  minPurchase: number;
  validUntil: string;
  termsConditions: string | null;
}

interface BusinessSettings {
  businessName: string;
  address: string;
  phone: string;
  email: string;
  gstNumber: string;
  logoUrl: string;
  invoicePrefix: string;
  taxRate: number;
  currency: string;
  enableGst: boolean;
  enableCoupons: boolean;
  thermalPrinterEnabled: boolean;
}

const PAYMENT_METHODS = [
  { value: "cash", label: "Cash", icon: Banknote },
  { value: "upi", label: "UPI", icon: Smartphone },
  { value: "card", label: "Card", icon: CreditCard },
  { value: "mixed", label: "Mixed", icon: Wallet },
];

const CATEGORIES = ["Saree", "Lehenga", "Kurti", "Dupatta", "Blouse", "Gown", "Fabric", "Accessory", "Other"];
const FABRICS = ["Silk", "Cotton", "Georgette", "Chiffon", "Velvet", "Linen", "Net", "Organza", "Jacquard", "Other"];

const emptyQuickItem = {
  productName: "",
  category: "Saree",
  designNumber: "",
  color: "",
  fabric: "Silk",
  quantity: 1,
  price: 0,
  purchasePrice: 0,
  discountType: null as "percentage" | "fixed" | null,
  discountValue: 0,
  gstRate: 0,
  notes: "",
  saveToInventory: false,
};

export default function BillingPage() {
  const router = useRouter();
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [businessSettings, setBusinessSettings] = useState<BusinessSettings | null>(null);
  const [customerSearch, setCustomerSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [amountPaid, setAmountPaid] = useState(0);
  const [enableGst, setEnableGst] = useState(false);
  const [taxRate, setTaxRate] = useState(0);
  const [showCouponDialog, setShowCouponDialog] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);
  const [showCheckoutDialog, setShowCheckoutDialog] = useState(false);
  const [showCustomerDialog, setShowCustomerDialog] = useState(false);
  const [showQuickItemDialog, setShowQuickItemDialog] = useState(false);
  const [quickItemForm, setQuickItemForm] = useState(emptyQuickItem);
  const [newCustomerName, setNewCustomerName] = useState("");
  const [newCustomerPhone, setNewCustomerPhone] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showProductSearch, setShowProductSearch] = useState(false);
  const [invoiceResult, setInvoiceResult] = useState<any>(null);
  const [showInvoiceDialog, setShowInvoiceDialog] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  // Calculated values
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountTotal = items.reduce((sum, item) => sum + item.discountAmount, 0);
  const afterDiscount = subtotal - discountTotal;
  const gstTotal = items.reduce((sum, item) => sum + item.gstAmount, 0);
  const taxAmount = enableGst ? (afterDiscount * taxRate) / 100 : gstTotal;
  const couponDiscount = selectedCoupon
    ? selectedCoupon.discountType === "fixed"
      ? selectedCoupon.discountValue
      : (afterDiscount * selectedCoupon.discountValue) / 100
    : 0;
  const grandTotal = afterDiscount + taxAmount - couponDiscount;
  const balanceAmount = Math.max(0, grandTotal - amountPaid);

  // Fetch data
  useEffect(() => {
    async function fetchData() {
      try {
        const [prodRes, settingsRes] = await Promise.all([
          fetch("/api/products?all=true"),
          fetch("/api/settings"),
        ]);
        if (prodRes.ok) {
          const data = await prodRes.json();
          setProducts(data.products || data || []);
        }
        if (settingsRes.ok) {
          const data = await settingsRes.json();
          setBusinessSettings(data.settings);
          if (data.settings?.taxRate) setTaxRate(data.settings.taxRate);
          if (data.settings?.enableGst) setEnableGst(data.settings.enableGst);
        }
      } catch (err) {
        console.error("Failed to fetch data:", err);
      }
    }
    // Demo data
    setProducts([
      { id: "1", name: "Banarasi Silk Saree", barcode: "BAR001", sellingPrice: 4500, stockQuantity: 15, fabric: "Silk", color: "Red", category: "Saree" },
      { id: "2", name: "Kanjivaram Silk Saree", barcode: "BAR002", sellingPrice: 8500, stockQuantity: 8, fabric: "Silk", color: "Green", category: "Saree" },
      { id: "3", name: "Cotton Printed Saree", barcode: "BAR003", sellingPrice: 1200, stockQuantity: 30, fabric: "Cotton", color: "Blue", category: "Saree" },
      { id: "4", name: "Georgette Saree", barcode: "BAR004", sellingPrice: 2500, stockQuantity: 20, fabric: "Georgette", color: "Pink", category: "Saree" },
      { id: "5", name: "Silk Dupatta", barcode: "BAR005", sellingPrice: 1800, stockQuantity: 25, fabric: "Silk", color: "Gold", category: "Dupatta" },
      { id: "6", name: "Designer Lehenga", barcode: "BAR006", sellingPrice: 12000, stockQuantity: 5, fabric: "Silk", color: "Maroon", category: "Lehenga" },
      { id: "7", name: "Cotton Kurti", barcode: "BAR007", sellingPrice: 899, stockQuantity: 40, fabric: "Cotton", color: "White", category: "Kurti" },
      { id: "8", name: "Silk Blouse Piece", barcode: "BAR008", sellingPrice: 1500, stockQuantity: 35, fabric: "Silk", color: "Multicolor", category: "Blouse" },
    ]);
    setCustomers([
      { id: "1", name: "Priya Sharma", phone: "9876543210" },
      { id: "2", name: "Anjali Patel", phone: "9876543211" },
      { id: "3", name: "Ritu Singh", phone: "9876543212" },
    ]);
    setCoupons([
      { id: "1", name: "₹500 OFF", code: "SAVE500", imageUrl: null, discountType: "fixed", discountValue: 500, minPurchase: 5000, validUntil: "2026-07-31", termsConditions: "Minimum purchase ₹5000" },
      { id: "2", name: "₹1000 OFF", code: "SAVE1000", imageUrl: null, discountType: "fixed", discountValue: 1000, minPurchase: 10000, validUntil: "2026-07-31", termsConditions: "Minimum purchase ₹10000" },
      { id: "3", name: "10% OFF", code: "PERCENT10", imageUrl: null, discountType: "percentage", discountValue: 10, minPurchase: 3000, validUntil: "2026-07-31", termsConditions: "Minimum purchase ₹3000" },
    ]);
    fetchData();
  }, []);

  // Initialize amount paid to grand total only when items first become non-empty
  const hasSetInitialPaid = useRef(false);
  useEffect(() => {
    if (items.length > 0 && !hasSetInitialPaid.current) {
      setAmountPaid(grandTotal);
      hasSetInitialPaid.current = true;
    } else if (items.length === 0) {
      hasSetInitialPaid.current = false;
      setAmountPaid(0);
    }
  }, [items.length, grandTotal]);

  // Filter products
  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.barcode && p.barcode.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (p.fabric && p.fabric.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const suggestedCoupon = coupons
    .filter((c) => grandTotal >= c.minPurchase)
    .sort((a, b) => {
      const valueA = a.discountType === "fixed" ? a.discountValue / a.minPurchase : a.discountValue;
      const valueB = b.discountType === "fixed" ? b.discountValue / b.minPurchase : b.discountValue;
      return valueB - valueA;
    })[0];

  // ======== Add from Inventory ========
  const addInventoryItem = useCallback((product: Product) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.productId === product.id && !item.isQuickItem);
      if (existing) {
        return prev.map((item) =>
          item.id === existing.id
            ? { ...item, quantity: item.quantity + 1, total: (item.quantity + 1) * item.price - item.discountAmount }
            : item
        );
      }
      return [
        ...prev,
        {
          id: crypto.randomUUID(),
          productId: product.id,
          productName: product.name,
          category: product.category || "",
          designNumber: "",
          color: product.color || "",
          fabric: product.fabric || "",
          quantity: 1,
          price: product.sellingPrice,
          purchasePrice: 0,
          discountType: null,
          discountValue: 0,
          discountAmount: 0,
          gstRate: 0,
          gstAmount: 0,
          total: product.sellingPrice,
          notes: "",
          saveToInventory: false,
          isQuickItem: false,
        },
      ];
    });
    setSearchQuery("");
    setShowProductSearch(false);
  }, []);

  // ======== Add Quick Item ========
  const addQuickItem = useCallback(() => {
    if (!quickItemForm.productName) {
      toast.error("Please enter a product name");
      return;
    }
    if (quickItemForm.price <= 0) {
      toast.error("Please enter a valid selling price");
      return;
    }

    const itemTotal = quickItemForm.price * quickItemForm.quantity;
    const discountAmount = quickItemForm.discountType === "percentage"
      ? (itemTotal * quickItemForm.discountValue) / 100
      : quickItemForm.discountType === "fixed"
        ? quickItemForm.discountValue
        : 0;
    const gstAmount = enableGst && taxRate > 0
      ? ((itemTotal - discountAmount) * taxRate) / 100
      : 0;

    setItems((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        productId: null,
        productName: quickItemForm.productName,
        category: quickItemForm.category,
        designNumber: quickItemForm.designNumber,
        color: quickItemForm.color,
        fabric: quickItemForm.fabric,
        quantity: quickItemForm.quantity,
        price: quickItemForm.price,
        purchasePrice: quickItemForm.purchasePrice,
        discountType: quickItemForm.discountType,
        discountValue: quickItemForm.discountValue,
        discountAmount,
        gstRate: enableGst && taxRate > 0 ? taxRate : 0,
        gstAmount,
        total: itemTotal - discountAmount + gstAmount,
        notes: quickItemForm.notes,
        saveToInventory: quickItemForm.saveToInventory,
        isQuickItem: true,
      },
    ]);

    setShowQuickItemDialog(false);
    setQuickItemForm(emptyQuickItem);
    toast.success("Item added to invoice");
  }, [quickItemForm, enableGst, taxRate]);

  const updateQuantity = useCallback((itemId: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.id === itemId
            ? { ...item, quantity: Math.max(1, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const updateItemDiscount = useCallback((itemId: string, type: "percentage" | "fixed" | null, value: number) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        const itemTotal = item.price * item.quantity;
        const discountAmount = type === "percentage"
          ? (itemTotal * value) / 100
          : type === "fixed"
            ? value
            : 0;
        const gstAmount = item.gstRate > 0
          ? ((itemTotal - discountAmount) * item.gstRate) / 100
          : 0;
        return {
          ...item,
          discountType: type,
          discountValue: value,
          discountAmount,
          gstAmount,
          total: itemTotal - discountAmount + gstAmount,
        };
      })
    );
  }, []);

  const removeItem = useCallback((itemId: string) => {
    setItems((prev) => prev.filter((item) => item.id !== itemId));
  }, []);

  const handleScanBarcode = useCallback(async () => {
    const barcode = prompt("Enter barcode:");
    if (barcode) {
      const product = products.find((p) => p.barcode === barcode);
      if (product) {
        addInventoryItem(product);
        toast.success("Product added via barcode");
      } else {
        toast.success("Barcode not found. Add item manually.");
        setQuickItemForm({ ...emptyQuickItem, productName: `Item ${barcode}` });
        setShowQuickItemDialog(true);
      }
    }
  }, [products, addInventoryItem]);

  // ======== Generate Invoice ========
  const handleSubmitInvoice = async () => {
    if (items.length === 0) {
      toast.error("Add at least one item to the invoice");
      return;
    }
    setShowCheckoutDialog(true);
  };

  const handleConfirmInvoice = async () => {
    setIsSubmitting(true);
    try {
      const invoiceData = {
        items: items.map((item) => ({
          productId: item.productId,
          productName: item.productName,
          category: item.category,
          designNumber: item.designNumber,
          color: item.color,
          fabric: item.fabric,
          quantity: item.quantity,
          price: item.price,
          purchasePrice: item.purchasePrice,
          discountType: item.discountType,
          discountValue: item.discountValue,
          discountAmount: item.discountAmount,
          gstRate: item.gstRate,
          gstAmount: item.gstAmount,
          total: item.total,
          notes: item.notes,
          saveToInventory: item.saveToInventory,
          isQuickItem: item.isQuickItem,
        })),
        customerName: selectedCustomer?.name || "Walk-in Customer",
        customerPhone: selectedCustomer?.phone || "",
        customerId: selectedCustomer?.id || null,
        subtotal,
        discountTotal,
        taxRate: enableGst ? taxRate : 0,
        taxAmount,
        couponDiscount,
        grandTotal,
        amountPaid,
        balanceAmount,
        paymentMethod,
        couponId: selectedCoupon?.id || null,
        notes: "",
      };

      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(invoiceData),
      });

      if (res.ok) {
        const result = await res.json();
        setInvoiceResult(result.invoice);
        setShowCheckoutDialog(false);
        setShowInvoiceDialog(true);
      } else {
        const err = await res.json();
        toast.error(err.error || "Failed to create invoice");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrint = useCallback(() => {
    if (!invoiceResult) return;
    const business = businessSettings || {
      businessName: "Vibhashi Boutique",
      address: "",
      phone: "",
      email: "",
      gstNumber: "",
      logoUrl: "",
      invoicePrefix: "INV",
      taxRate: 0,
      currency: "₹",
      enableGst: false,
      enableCoupons: false,
      thermalPrinterEnabled: false,
    };
    const doc = generatePDF(invoiceResult, business);
    doc.autoPrint();
    doc.output("dataurlnewwindow");
  }, [invoiceResult, businessSettings]);

  const handleDownloadPDF = useCallback(() => {
    if (!invoiceResult) return;
    const business = businessSettings || {
      businessName: "Vibhashi Boutique",
      address: "",
      phone: "",
      email: "",
      gstNumber: "",
      logoUrl: "",
      invoicePrefix: "INV",
      taxRate: 0,
      currency: "₹",
      enableGst: false,
      enableCoupons: false,
      thermalPrinterEnabled: false,
    };
    const doc = generatePDF(invoiceResult, business);
    doc.save(`Invoice-${invoiceResult.invoiceNumber}.pdf`);
    toast.success("PDF downloaded");
  }, [invoiceResult, businessSettings]);

  const handleWhatsApp = useCallback(() => {
    if (!invoiceResult) return;
    const text = `*${businessSettings?.businessName || "Vibhashi Boutique"}*\nInvoice: ${invoiceResult.invoiceNumber}\nTotal: ${formatCurrency(invoiceResult.grandTotal)}\nPayment: ${invoiceResult.paymentMethod.toUpperCase()}\n\nThank you for shopping with us!`;
    const phone = invoiceResult.customerPhone || selectedCustomer?.phone || "";
    const whatsappUrl = phone
      ? `https://wa.me/91${phone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(whatsappUrl, "_blank");
  }, [invoiceResult, businessSettings, selectedCustomer]);

  const handleEmail = useCallback(() => {
    if (!invoiceResult) return;
    const subject = encodeURIComponent(`Invoice ${invoiceResult.invoiceNumber} - ${businessSettings?.businessName || "Vibhashi Boutique"}`);
    const body = encodeURIComponent(
      `Dear ${invoiceResult.customerName},\n\nThank you for your purchase!\n\nInvoice #: ${invoiceResult.invoiceNumber}\nTotal: ${formatCurrency(invoiceResult.grandTotal)}\n\nPlease find your invoice attached.\n\nThank you,\n${businessSettings?.businessName || "Vibhashi Boutique"}`
    );
    window.open(`mailto:?subject=${subject}&body=${body}`, "_blank");
  }, [invoiceResult, businessSettings]);

  const finishInvoice = () => {
    setShowInvoiceDialog(false);
    setItems([]);
    setSelectedCustomer(null);
    setSelectedCoupon(null);
    setPaymentMethod("cash");
    setAmountPaid(0);
    setInvoiceResult(null);
    router.push("/invoices");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-pink-600 bg-clip-text text-transparent">
            Billing
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Hybrid billing — search inventory or add items instantly
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleScanBarcode} className="rounded-xl gap-2">
            <Barcode className="w-4 h-4" />
            <span className="hidden sm:inline">Scan</span>
          </Button>
          <Button
            onClick={() => {
              setQuickItemForm(emptyQuickItem);
              setShowQuickItemDialog(true);
            }}
            className="rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white shadow-lg shadow-violet-200 dark:shadow-violet-900/30 gap-2"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Item</span>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        {/* Left Column */}
        <div className="space-y-4">
          {/* Product Search */}
          <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl">
            <CardContent className="p-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    ref={searchRef}
                    placeholder="Search inventory by name, barcode, or fabric..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setShowProductSearch(true);
                    }}
                    onFocus={() => setShowProductSearch(true)}
                    className="pl-10 h-12 rounded-xl border-border text-base bg-background"
                  />
                </div>
              </div>

              <AnimatePresence>
                {showProductSearch && searchQuery && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mt-2 max-h-60 overflow-y-auto rounded-xl border border-gray-100 dark:border-border bg-white dark:bg-popover shadow-lg"
                  >
                    {filteredProducts.length === 0 ? (
                      <div className="p-4 text-center text-sm text-muted-foreground">
                        No inventory items found.{" "}
                        <button
                          onClick={() => {
                            setShowProductSearch(false);
                            setQuickItemForm({ ...emptyQuickItem, productName: searchQuery });
                            setShowQuickItemDialog(true);
                          }}
                          className="text-violet-500 hover:text-violet-600 font-medium"
                        >
                          Add &quot;{searchQuery}&quot; as new item
                        </button>
                      </div>
                    ) : (
                      filteredProducts.map((product) => (
                        <button
                          key={product.id}
                          onClick={() => addInventoryItem(product)}
                          className="w-full flex items-center justify-between p-3 hover:bg-violet-50 dark:hover:bg-violet-500/10 transition-colors text-left"
                        >
                          <div>
                            <p className="text-sm font-medium">{product.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {product.fabric} | {product.color} | Stock: {product.stockQuantity}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium text-violet-600 dark:text-violet-400">
                              {formatCurrency(product.sellingPrice)}
                            </p>
                            <Badge variant="secondary" className="text-[10px]">
                              {product.barcode || "No barcode"}
                            </Badge>
                          </div>
                        </button>
                      ))
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>

          {/* Invoice Items */}
          <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-violet-500" />
                Invoice Items ({items.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {items.length === 0 ? (
                <div className="text-center py-12">
                  <Receipt className="w-16 h-16 mx-auto mb-4 text-gray-200 dark:text-muted-foreground/30" />
                  <p className="text-sm text-muted-foreground">No items added yet</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Search inventory above or click &quot;+ Add Item&quot; for quick billing
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setQuickItemForm(emptyQuickItem);
                      setShowQuickItemDialog(true);
                    }}
                    className="mt-4 rounded-xl"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add First Item
                  </Button>
                </div>
              ) : (
                <ScrollArea className="max-h-[500px]">
                  <div className="space-y-2">
                    {items.map((item) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="p-3 rounded-xl bg-gray-50 dark:bg-muted hover:bg-gray-100 dark:hover:bg-accent transition-colors"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium truncate">{item.productName}</p>
                              {item.isQuickItem && (
                                <Badge variant="secondary" className="text-[9px] px-1 py-0 flex-shrink-0">
                                  Quick
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {item.fabric}{item.color ? ` | ${item.color}` : ""}
                              {item.category ? ` | ${item.category}` : ""}
                              {item.designNumber ? ` | #${item.designNumber}` : ""}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeItem(item.id)}
                            className="h-8 w-8 text-red-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg flex-shrink-0 ml-2"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          {/* Quantity */}
                          <div className="flex items-center gap-1">
                            <Button variant="outline" size="icon" onClick={() => updateQuantity(item.id, -1)} className="h-7 w-7 rounded-lg" disabled={item.quantity <= 1}>
                              <Minus className="w-3 h-3" />
                            </Button>
                            <span className="w-7 text-center text-sm font-medium">{item.quantity}</span>
                            <Button variant="outline" size="icon" onClick={() => updateQuantity(item.id, 1)} className="h-7 w-7 rounded-lg">
                              <Plus className="w-3 h-3" />
                            </Button>
                          </div>

                          {/* Discount */}
                          <div className="flex items-center gap-1">
                            <select
                              value={item.discountType || ""}
                              onChange={(e) => updateItemDiscount(item.id, (e.target.value as "percentage" | "fixed") || null, item.discountValue)}
                              className="h-7 text-xs rounded-lg border border-border bg-background px-1.5 text-foreground"
                            >
                              <option value="">No Disc</option>
                              <option value="percentage">%</option>
                              <option value="fixed">₹</option>
                            </select>
                            {item.discountType && (
                              <Input
                                type="number"
                                placeholder="0"
                                value={item.discountValue || ""}
                                onChange={(e) => updateItemDiscount(item.id, item.discountType, Number(e.target.value))}
                                className="h-7 w-14 text-xs rounded-lg bg-white dark:bg-card"
                              />
                            )}
                          </div>

                          {/* Total */}
                          <div className="ml-auto text-right">
                            <p className="text-sm font-bold">{formatCurrency(item.total)}</p>
                            {item.discountAmount > 0 && (
                              <p className="text-[10px] text-emerald-600 dark:text-emerald-400">-{formatCurrency(item.discountAmount)}</p>
                            )}
                          </div>
                        </div>

                        {item.notes && (
                          <p className="text-[10px] text-muted-foreground mt-1 italic">{item.notes}</p>
                        )}
                      </motion.div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          {/* Customer Selection */}
          <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl">
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <User className="w-4 h-4 text-violet-500" />
                <span className="text-sm font-medium">Customer</span>
              </div>
              {selectedCustomer ? (
                <div className="flex items-center justify-between p-3 rounded-xl bg-violet-50 dark:bg-violet-500/10">
                  <div>
                    <p className="text-sm font-medium">{selectedCustomer.name}</p>
                    <p className="text-xs text-muted-foreground">{selectedCustomer.phone}</p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => setSelectedCustomer(null)} className="h-8 w-8 rounded-lg">
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Input
                    placeholder="Search customer..."
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    className="h-9 text-sm rounded-xl bg-white dark:bg-card"
                  />
                  <Button variant="outline" size="icon" onClick={() => setShowCustomerDialog(true)} className="h-9 w-9 rounded-xl flex-shrink-0">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              )}
              {customerSearch && !selectedCustomer && (
                <div className="mt-2 space-y-1">
                  {customers
                    .filter((c) => c.name.toLowerCase().includes(customerSearch.toLowerCase()))
                    .map((customer) => (
                      <button
                        key={customer.id}
                        onClick={() => { setSelectedCustomer(customer); setCustomerSearch(""); }}
                        className="w-full text-left p-2 rounded-lg hover:bg-violet-50 dark:hover:bg-violet-500/10 transition-colors text-sm"
                      >
                        {customer.name} - {customer.phone}
                      </button>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Summary */}
          <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl bg-gradient-to-br from-violet-50 to-pink-50 dark:from-violet-500/10 dark:to-pink-500/10">
            <CardContent className="p-4 space-y-2.5">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Discount</span>
                <span className="font-medium text-emerald-600 dark:text-emerald-400">-{formatCurrency(discountTotal)}</span>
              </div>
              {enableGst && taxRate > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">GST ({taxRate}%)</span>
                  <span className="font-medium">{formatCurrency(taxAmount)}</span>
                </div>
              )}
              <Separator />
              {selectedCoupon && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Coupon: {selectedCoupon.name}</span>
                  <span className="font-medium text-emerald-600 dark:text-emerald-400">-{formatCurrency(couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="text-base font-bold">Grand Total</span>
                <span className="text-xl font-bold bg-gradient-to-r from-violet-600 to-pink-600 bg-clip-text text-transparent">
                  {formatCurrency(grandTotal)}
                </span>
              </div>

              {/* Amount Paid */}
              <Separator />
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-sm text-muted-foreground">Amount Paid</Label>
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-medium">₹</span>
                    <input
                      type="number"
                      value={amountPaid}
                      onChange={(e) => setAmountPaid(Math.max(0, Number(e.target.value)))}
                      className="w-24 h-8 text-right text-sm font-medium rounded-lg border border-border bg-white dark:bg-card px-2 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                    />
                  </div>
                </div>
                {balanceAmount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-red-500 dark:text-red-400">Balance Due</span>
                    <span className="font-bold text-red-500 dark:text-red-400">{formatCurrency(balanceAmount)}</span>
                  </div>
                )}
                {balanceAmount === 0 && amountPaid > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-emerald-600 dark:text-emerald-400">Change</span>
                    <span className="font-medium text-emerald-600 dark:text-emerald-400">{formatCurrency(Math.max(0, amountPaid - grandTotal))}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* GST Toggle */}
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <Switch checked={enableGst} onCheckedChange={setEnableGst} />
              <Label className="text-sm">Enable GST</Label>
            </div>
            {enableGst && (
              <div className="flex items-center gap-1">
                <Input
                  type="number"
                  value={taxRate}
                  onChange={(e) => setTaxRate(Number(e.target.value))}
                  className="w-16 h-8 text-sm rounded-lg bg-white dark:bg-card"
                  placeholder="%"
                />
                <span className="text-xs text-muted-foreground">%</span>
              </div>
            )}
          </div>

          {/* Payment Method */}
          <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl">
            <CardContent className="p-4">
              <p className="text-sm font-medium mb-3">Payment Method</p>
              <div className="grid grid-cols-2 gap-2">
                {PAYMENT_METHODS.map((method) => {
                  const Icon = method.icon;
                  return (
                    <button
                      key={method.value}
                      onClick={() => setPaymentMethod(method.value)}
                      className={`flex items-center gap-2 p-3 rounded-xl text-sm transition-all ${
                        paymentMethod === method.value
                          ? "bg-violet-500 text-white shadow-lg shadow-violet-200 dark:shadow-violet-900/30"
                          : "bg-gray-50 dark:bg-muted text-gray-600 dark:text-muted-foreground hover:bg-gray-100 dark:hover:bg-accent"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {method.label}
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="space-y-2">
            <Button
              onClick={handleSubmitInvoice}
              disabled={items.length === 0}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white shadow-lg shadow-violet-200 dark:shadow-violet-900/30 text-base font-medium"
            >
              <FileText className="w-4 h-4 mr-2" />
              Generate Invoice
            </Button>
          </div>
        </div>
      </div>

      {/* ======== Quick Add Item Dialog ======== */}
      <Dialog open={showQuickItemDialog} onOpenChange={setShowQuickItemDialog}>
        <DialogContent className="sm:max-w-xl rounded-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-violet-500" />
              Add New Item
            </DialogTitle>
            <DialogDescription>
              Enter saree or product details. Inventory is optional.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-4">
            {/* Product Name */}
            <div className="col-span-2">
              <Label className="text-sm font-medium">Product Name *</Label>
              <Input
                value={quickItemForm.productName}
                onChange={(e) => setQuickItemForm({ ...quickItemForm, productName: e.target.value })}
                placeholder="e.g. Banarasi Silk Saree - Red"
                className="rounded-xl mt-1"
              />
            </div>

            {/* Category */}
            <div>
              <Label className="text-sm font-medium">Category</Label>
              <select
                value={quickItemForm.category}
                onChange={(e) => setQuickItemForm({ ...quickItemForm, category: e.target.value })}
                className="w-full h-10 rounded-xl border border-gray-200 dark:border-border bg-white dark:bg-card px-3 mt-1 text-sm"
              >
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* Design Number */}
            <div>
              <Label className="text-sm font-medium">Design #</Label>
              <Input
                value={quickItemForm.designNumber}
                onChange={(e) => setQuickItemForm({ ...quickItemForm, designNumber: e.target.value })}
                placeholder="Optional"
                className="rounded-xl mt-1"
              />
            </div>

            {/* Color */}
            <div>
              <Label className="text-sm font-medium">Colour</Label>
              <Input
                value={quickItemForm.color}
                onChange={(e) => setQuickItemForm({ ...quickItemForm, color: e.target.value })}
                placeholder="e.g. Red, Blue"
                className="rounded-xl mt-1"
              />
            </div>

            {/* Fabric */}
            <div>
              <Label className="text-sm font-medium">Fabric</Label>
              <select
                value={quickItemForm.fabric}
                onChange={(e) => setQuickItemForm({ ...quickItemForm, fabric: e.target.value })}
                className="w-full h-10 rounded-xl border border-gray-200 dark:border-border bg-white dark:bg-card px-3 mt-1 text-sm"
              >
                {FABRICS.map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>

            {/* Quantity */}
            <div>
              <Label className="text-sm font-medium">Quantity</Label>
              <Input
                type="number"
                value={quickItemForm.quantity}
                onChange={(e) => setQuickItemForm({ ...quickItemForm, quantity: Math.max(1, Number(e.target.value)) })}
                className="rounded-xl mt-1"
                min={1}
              />
            </div>

            {/* Purchase Price */}
            <div>
              <Label className="text-sm font-medium">Purchase Price</Label>
              <Input
                type="number"
                value={quickItemForm.purchasePrice || ""}
                onChange={(e) => setQuickItemForm({ ...quickItemForm, purchasePrice: Number(e.target.value) })}
                placeholder="Optional"
                className="rounded-xl mt-1"
              />
            </div>

            {/* Selling Price */}
            <div>
              <Label className="text-sm font-medium">Selling Price (₹) *</Label>
              <Input
                type="number"
                value={quickItemForm.price || ""}
                onChange={(e) => setQuickItemForm({ ...quickItemForm, price: Number(e.target.value) })}
                placeholder="Enter price"
                className="rounded-xl mt-1"
              />
            </div>

            {/* Discount */}
            <div>
              <Label className="text-sm font-medium">Discount</Label>
              <div className="flex gap-1 mt-1">
                <select
                  value={quickItemForm.discountType || ""}
                  onChange={(e) => setQuickItemForm({ ...quickItemForm, discountType: (e.target.value as "percentage" | "fixed") || null })}
                  className="w-20 h-10 rounded-xl border border-gray-200 dark:border-border bg-white dark:bg-card px-2 text-sm"
                >
                  <option value="">None</option>
                  <option value="percentage">%</option>
                  <option value="fixed">₹</option>
                </select>
                {quickItemForm.discountType && (
                  <Input
                    type="number"
                    value={quickItemForm.discountValue || ""}
                    onChange={(e) => setQuickItemForm({ ...quickItemForm, discountValue: Number(e.target.value) })}
                    placeholder="Value"
                    className="flex-1 rounded-xl"
                  />
                )}
              </div>
            </div>

            {/* GST */}
            <div>
              <Label className="text-sm font-medium">GST Rate (%)</Label>
              <Input
                type="number"
                value={quickItemForm.gstRate || ""}
                onChange={(e) => setQuickItemForm({ ...quickItemForm, gstRate: Number(e.target.value) })}
                placeholder="0"
                className="rounded-xl mt-1"
              />
            </div>

            {/* Notes */}
            <div className="col-span-2">
              <Label className="text-sm font-medium">Notes</Label>
              <Input
                value={quickItemForm.notes}
                onChange={(e) => setQuickItemForm({ ...quickItemForm, notes: e.target.value })}
                placeholder="Optional notes"
                className="rounded-xl mt-1"
              />
            </div>

            {/* Save to Inventory Toggle */}
            <div className="col-span-2 flex items-center gap-3 p-3 rounded-xl bg-amber-50 dark:bg-amber-500/5 border border-amber-200 dark:border-amber-500/20">
              <Checkbox
                checked={quickItemForm.saveToInventory}
                onCheckedChange={(checked) => setQuickItemForm({ ...quickItemForm, saveToInventory: !!checked })}
                id="save-to-inventory"
              />
              <div>
                <Label htmlFor="save-to-inventory" className="text-sm font-medium cursor-pointer">
                  Save this item to Inventory
                </Label>
                <p className="text-xs text-muted-foreground">
                  Unchecked = Quick Sale (item won&apos;t be saved to inventory)
                </p>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 mt-2">
            <Button variant="outline" onClick={() => setShowQuickItemDialog(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              onClick={addQuickItem}
              className="rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add to Invoice
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ======== Checkout Dialog ======== */}
      <Dialog open={showCheckoutDialog} onOpenChange={setShowCheckoutDialog}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <Receipt className="w-5 h-5 text-violet-500" />
              Confirm Invoice
            </DialogTitle>
            <DialogDescription>
              {suggestedCoupon && !selectedCoupon && (
                <span className="text-amber-600 dark:text-amber-400 font-medium">
                  💡 Save with {suggestedCoupon.name} coupon!
                </span>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            {/* Coupon Option */}
            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-muted">
              <Checkbox
                checked={!!selectedCoupon}
                onCheckedChange={(checked) => {
                  if (checked) setShowCouponDialog(true);
                  else setSelectedCoupon(null);
                }}
              />
              <div>
                <p className="text-sm font-medium">Apply a coupon</p>
                {selectedCoupon && (
                  <p className="text-xs text-emerald-600 dark:text-emerald-400">
                    {selectedCoupon.name} applied (-{formatCurrency(couponDiscount)})
                  </p>
                )}
              </div>
            </div>

            {/* Summary */}
            <div className="bg-gray-50 dark:bg-muted rounded-xl p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Items</span>
                <span>{items.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Discount</span>
                <span className="text-emerald-600 dark:text-emerald-400">-{formatCurrency(discountTotal)}</span>
              </div>
              {enableGst && taxRate > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">GST ({taxRate}%)</span>
                  <span>{formatCurrency(taxAmount)}</span>
                </div>
              )}
              {selectedCoupon && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Coupon</span>
                  <span className="text-emerald-600 dark:text-emerald-400">-{formatCurrency(couponDiscount)}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between font-bold text-base">
                <span>Grand Total</span>
                <span className="text-violet-600 dark:text-violet-400">{formatCurrency(grandTotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Amount Paid</span>
                <span>{formatCurrency(amountPaid)}</span>
              </div>
              {balanceAmount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-red-500 dark:text-red-400">Balance</span>
                  <span className="font-medium text-red-500 dark:text-red-400">{formatCurrency(balanceAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Payment</span>
                <span className="capitalize font-medium">{paymentMethod}</span>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowCheckoutDialog(false)} className="rounded-xl">Cancel</Button>
            <Button onClick={handleConfirmInvoice} disabled={isSubmitting} className="rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white">
              {isSubmitting ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating...</>
              ) : (
                <><Check className="w-4 h-4 mr-2" /> Confirm & Generate</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ======== Coupon Dialog ======== */}
      <Dialog open={showCouponDialog} onOpenChange={setShowCouponDialog}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <Ticket className="w-5 h-5 text-violet-500" /> Select Coupon
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            <button onClick={() => { setSelectedCoupon(null); setShowCouponDialog(false); }}
              className="w-full p-4 rounded-xl border-2 border-dashed border-gray-200 dark:border-border hover:border-gray-300 text-center transition-colors">
              <p className="text-sm font-medium text-muted-foreground">No Coupon</p>
            </button>
            {coupons.map((coupon) => {
              const isEligible = grandTotal >= coupon.minPurchase;
              return (
                <button key={coupon.id} onClick={() => { if (isEligible) { setSelectedCoupon(coupon); setShowCouponDialog(false); toast.success(`Coupon ${coupon.name} applied!`); } }}
                  disabled={!isEligible}
                  className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                    selectedCoupon?.id === coupon.id
                      ? "border-violet-500 bg-violet-50 dark:bg-violet-500/10"
                      : isEligible
                        ? "border-gray-200 dark:border-border hover:border-violet-300 hover:bg-violet-50 dark:hover:bg-violet-500/10"
                        : "border-gray-100 dark:border-border bg-gray-50 dark:bg-muted opacity-60"
                  }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-base">{coupon.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Min: {formatCurrency(coupon.minPurchase)}</p>
                    </div>
                    <Badge variant={isEligible ? "default" : "secondary"}>{isEligible ? "Eligible" : `Need ${formatCurrency(coupon.minPurchase - grandTotal)} more`}</Badge>
                  </div>
                </button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>

      {/* ======== New Customer Dialog ======== */}
      <Dialog open={showCustomerDialog} onOpenChange={setShowCustomerDialog}>
        <DialogContent className="sm:max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle>New Customer</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Customer Name</Label>
              <Input value={newCustomerName} onChange={(e) => setNewCustomerName(e.target.value)} className="rounded-xl mt-1" placeholder="Enter name" />
            </div>
            <div>
              <Label>Phone Number</Label>
              <Input value={newCustomerPhone} onChange={(e) => setNewCustomerPhone(e.target.value)} className="rounded-xl mt-1" placeholder="Enter phone" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCustomerDialog(false)} className="rounded-xl">Cancel</Button>
            <Button onClick={() => {
              if (newCustomerName && newCustomerPhone) {
                setSelectedCustomer({ id: crypto.randomUUID(), name: newCustomerName, phone: newCustomerPhone });
                setNewCustomerName(""); setNewCustomerPhone(""); setShowCustomerDialog(false);
                toast.success("Customer added");
              }
            }} className="rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 text-white" disabled={!newCustomerName || !newCustomerPhone}>Add Customer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ======== Invoice Generated Dialog ======== */}
      <Dialog open={showInvoiceDialog} onOpenChange={setShowInvoiceDialog}>
        <DialogContent className="sm:max-w-2xl rounded-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                <Check className="w-5 h-5 text-white" />
              </div>
              Invoice Generated
            </DialogTitle>
          </DialogHeader>

          {/* Premium Invoice Receipt */}
          {invoiceResult && (
            <div id="invoice-receipt" className="bg-white rounded-2xl p-6 sm:p-8 shadow-inner border">
              {/* Header */}
              <div className="text-center border-b-2 border-violet-100 pb-6 mb-6">
                {businessSettings?.logoUrl && (
                  <img src={businessSettings.logoUrl} alt="Logo" className="w-16 h-16 mx-auto mb-3 object-contain rounded-xl" />
                )}
                <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-pink-600 bg-clip-text text-transparent">
                  {businessSettings?.businessName || "Vibhashi Boutique"}
                </h2>
                {businessSettings?.address && (
                  <p className="text-xs text-gray-500 mt-1 max-w-md mx-auto">{businessSettings.address}</p>
                )}
                <div className="flex items-center justify-center gap-4 mt-2 text-xs text-gray-500">
                  {businessSettings?.phone && <span>📞 {businessSettings.phone}</span>}
                  {businessSettings?.email && <span>✉ {businessSettings.email}</span>}
                  {businessSettings?.gstNumber && <span>GST: {businessSettings.gstNumber}</span>}
                </div>
              </div>

              {/* Invoice Info */}
              <div className="flex justify-between items-start mb-6">
                <div>
                  <p className="text-xs text-gray-500">Invoice Number</p>
                  <p className="text-lg font-bold text-gray-800">{invoiceResult.invoiceNumber}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">Date</p>
                  <p className="text-sm font-medium text-gray-800">
                    {new Date(invoiceResult.createdAt).toLocaleDateString("en-IN", {
                      day: "2-digit", month: "short", year: "numeric",
                      hour: "2-digit", minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>

              {/* Customer */}
              <div className="bg-violet-50 rounded-xl p-4 mb-6">
                <p className="text-xs text-violet-500 font-medium">Bill To</p>
                <p className="text-base font-semibold text-gray-800">{invoiceResult.customerName}</p>
                {invoiceResult.customerPhone && (
                  <p className="text-sm text-gray-600">📞 {invoiceResult.customerPhone}</p>
                )}
              </div>

              {/* Items Table */}
              <table className="w-full text-sm mb-6">
                <thead>
                  <tr className="border-b-2 border-violet-100">
                    <th className="text-left py-2 text-xs text-gray-500 font-medium">#</th>
                    <th className="text-left py-2 text-xs text-gray-500 font-medium">Product</th>
                    <th className="text-center py-2 text-xs text-gray-500 font-medium">Qty</th>
                    <th className="text-right py-2 text-xs text-gray-500 font-medium">Price</th>
                    <th className="text-right py-2 text-xs text-gray-500 font-medium">Disc</th>
                    <th className="text-right py-2 text-xs text-gray-500 font-medium">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {invoiceResult.items?.map((item: any, i: number) => (
                    <tr key={i} className="border-b border-gray-100">
                      <td className="py-3 text-gray-500">{i + 1}</td>
                      <td className="py-3">
                        <p className="font-medium text-gray-800">{item.productName}</p>
                        {(item.fabric || item.color) && (
                          <p className="text-xs text-gray-500">
                            {[item.fabric, item.color, item.designNumber ? `#${item.designNumber}` : ""].filter(Boolean).join(" | ")}
                          </p>
                        )}
                      </td>
                      <td className="py-3 text-center">{item.quantity}</td>
                      <td className="py-3 text-right">₹{Number(item.price).toFixed(2)}</td>
                      <td className="py-3 text-right text-emerald-600">
                        {item.discountAmount > 0 ? `-₹${Number(item.discountAmount).toFixed(2)}` : "-"}
                      </td>
                      <td className="py-3 text-right font-medium">₹{Number(item.total).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Totals */}
              <div className="border-t-2 border-violet-100 pt-4 space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Subtotal</span>
                  <span>₹{Number(invoiceResult.subtotal).toFixed(2)}</span>
                </div>
                {Number(invoiceResult.discountTotal) > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Discount</span>
                    <span className="text-emerald-600">-₹{Number(invoiceResult.discountTotal).toFixed(2)}</span>
                  </div>
                )}
                {Number(invoiceResult.taxAmount) > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">GST ({Number(invoiceResult.taxRate)}%)</span>
                    <span>₹{Number(invoiceResult.taxAmount).toFixed(2)}</span>
                  </div>
                )}
                {Number(invoiceResult.couponDiscount) > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Coupon</span>
                    <span className="text-emerald-600">-₹{Number(invoiceResult.couponDiscount).toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold border-t border-gray-200 pt-2 mt-2">
                  <span>Grand Total</span>
                  <span className="text-violet-600">₹{Number(invoiceResult.grandTotal).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Payment</span>
                  <span className="capitalize font-medium">{invoiceResult.paymentMethod}</span>
                </div>
                {Number(invoiceResult.amountPaid) > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Paid</span>
                    <span>₹{Number(invoiceResult.amountPaid).toFixed(2)}</span>
                  </div>
                )}
                {Number(invoiceResult.balanceAmount) > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-red-500">Balance Due</span>
                    <span className="text-red-500 font-medium">₹{Number(invoiceResult.balanceAmount).toFixed(2)}</span>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="text-center mt-8 pt-6 border-t border-gray-100">
                <p className="text-sm font-medium text-violet-600">✨ Thank you for shopping with us! ✨</p>
                <p className="text-xs text-gray-400 mt-1">Visit Again - {businessSettings?.businessName || "Vibhashi Boutique"}</p>
                <p className="text-[10px] text-gray-400 mt-1">Items once sold cannot be exchanged without original bill within 7 days.</p>
                <div className="mt-4 flex items-center justify-center gap-6 text-[10px] text-gray-400">
                  <span>──────────</span>
                  <span className="text-xs font-medium text-gray-500">Authorized Signature</span>
                  <span>──────────</span>
                </div>
                {/* QR Code */}
                <div className="mt-4 flex justify-center">
                  <div className="bg-white rounded-xl p-2 border border-gray-100">
                    <QRCodeSVG
                      value={`${window.location.origin}/invoices/${invoiceResult.id || invoiceResult.invoiceNumber}`}
                      size={80}
                      level="M"
                      includeMargin
                    />
                  </div>
                </div>
                <p className="text-[8px] text-gray-300 mt-2">#{invoiceResult.invoiceNumber}</p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <DialogFooter className="gap-2 flex-wrap sm:flex-nowrap">
            <Button variant="outline" onClick={handlePrint} className="rounded-xl flex-1">
              <Printer className="w-4 h-4 mr-2" /> Print
            </Button>
            <Button variant="outline" onClick={handleDownloadPDF} className="rounded-xl flex-1">
              <Download className="w-4 h-4 mr-2" /> PDF
            </Button>
            <Button variant="outline" onClick={handleWhatsApp} className="rounded-xl flex-1">
              <Share2 className="w-4 h-4 mr-2" /> WhatsApp
            </Button>
            <Button variant="outline" onClick={handleEmail} className="rounded-xl flex-1">
              <Mail className="w-4 h-4 mr-2" /> Email
            </Button>
            <Button onClick={finishInvoice} className="rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white flex-1">
              <Check className="w-4 h-4 mr-2" /> Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
