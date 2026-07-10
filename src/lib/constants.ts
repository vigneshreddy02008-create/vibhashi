export const BUSINESS_NAME = "Vibhashi Boutique";

export const PAYMENT_METHODS = [
  { value: "cash", label: "Cash", icon: "Banknote" },
  { value: "upi", label: "UPI", icon: "Smartphone" },
  { value: "card", label: "Card", icon: "CreditCard" },
  { value: "mixed", label: "Mixed Payment", icon: "Wallet" },
] as const;

export const DISCOUNT_TYPES = [
  { value: "percentage", label: "Percentage (%)" },
  { value: "fixed", label: "Fixed Amount (₹)" },
] as const;

export const INVENTORY_TYPES = [
  { value: "purchase", label: "Purchase" },
  { value: "sale", label: "Sale" },
  { value: "adjustment", label: "Adjustment" },
  { value: "return", label: "Return" },
] as const;

export const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: "LayoutDashboard" },
  { href: "/billing", label: "Billing", icon: "Receipt" },
  { href: "/products", label: "Products", icon: "ShoppingBag" },
  { href: "/customers", label: "Customers", icon: "Users" },
  { href: "/invoices", label: "Invoices", icon: "FileText" },
  { href: "/coupons", label: "Coupons", icon: "Ticket" },
  { href: "/inventory", label: "Inventory", icon: "Package" },
  { href: "/reports", label: "Reports", icon: "BarChart3" },
  { href: "/settings", label: "Settings", icon: "Settings" },
] as const;

export const COLORS = {
  primary: "#8B5CF6",
  primaryDark: "#7C3AED",
  secondary: "#EC4899",
  accent: "#F59E0B",
  success: "#10B981",
  warning: "#F59E0B",
  error: "#EF4444",
  background: "#FAFAFA",
  card: "#FFFFFF",
  text: "#1F2937",
  textMuted: "#6B7280",
  border: "#E5E7EB",
};
