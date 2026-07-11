"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  LayoutDashboard,
  Receipt,
  ShoppingBag,
  Users,
  FileText,
  Ticket,
  Package,
  BarChart3,
  Settings,
  LogOut,
  Store,
  Menu,
  X,
  ChevronRight,
  Bell,
  Search,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { NoAccess } from "@/components/no-access";
import type { Permission } from "@/lib/permissions";

const NAV_ITEMS: { href: string; label: string; icon: any; permission: Permission }[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, permission: "dashboard" },
  { href: "/billing", label: "Billing", icon: Receipt, permission: "billing" },
  { href: "/products", label: "Products", icon: ShoppingBag, permission: "products" },
  { href: "/customers", label: "Customers", icon: Users, permission: "customers" },
  { href: "/invoices", label: "Invoices", icon: FileText, permission: "invoices" },
  { href: "/coupons", label: "Coupons", icon: Ticket, permission: "coupons" },
  { href: "/inventory", label: "Inventory", icon: Package, permission: "inventory" },
  { href: "/reports", label: "Reports", icon: BarChart3, permission: "reports" },
  { href: "/settings", label: "Settings", icon: Settings, permission: "settings" },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status, update } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [livePermissions, setLivePermissions] = useState<Record<string, boolean>>({});
  const [liveUser, setLiveUser] = useState<any>(null);

  // Fetch fresh permissions from DB on mount, route change, and every 30s
  useEffect(() => {
    const fetchPermissions = async () => {
      try {
        const res = await fetch("/api/me");
        if (res.ok) {
          const data = await res.json();
          setLivePermissions(data.permissions || {});
          setLiveUser(data);
        }
      } catch {
        // Fallback to session permissions
      }
    };
    fetchPermissions();
    // Re-fetch on route change
    const interval = setInterval(fetchPermissions, 30000);
    return () => clearInterval(interval);
  }, [pathname]);

  // Sync session with DB permissions when they change
  useEffect(() => {
    if (livePermissions && Object.keys(livePermissions).length > 0) {
      const currentPerms = (session?.user as any)?.permissions;
      if (JSON.stringify(currentPerms) !== JSON.stringify(livePermissions)) {
        update({ permissions: livePermissions, role: liveUser?.role });
      }
    }
  }, [livePermissions, session, update, liveUser]);

  // Use live permissions from DB first, fallback to session JWT
  const permissions = Object.keys(livePermissions).length > 0 ? livePermissions : ((session?.user as any)?.permissions || {});
  const userRole = liveUser?.role || (session?.user as any)?.role || "staff";

  // Filter nav items by permissions
  const visibleNavItems = NAV_ITEMS.filter((item) => permissions[item.permission] === true);

  // Map route path to required permission
  const getRequiredPermission = (path: string): Permission | null => {
    const item = NAV_ITEMS.find(
      (nav) => path === nav.href || (nav.href !== "/" && path.startsWith(nav.href))
    );
    return item?.permission || null;
  };

  // Check if user has any permissions at all
  const hasNoAccess = status === "authenticated" && visibleNavItems.length === 0;

  // Redirect if current page requires a permission the user doesn't have
  useEffect(() => {
    if (Object.keys(permissions).length === 0) return;
    if (status !== "authenticated") return;

    const required = getRequiredPermission(pathname);
    if (required && permissions[required] !== true && visibleNavItems.length > 0) {
      // Redirect to first allowed page
      router.replace(visibleNavItems[0].href);
    }
  }, [pathname, permissions, status, router, visibleNavItems]);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-50 to-pink-50">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        >
          <Store className="w-12 h-12 text-violet-500" />
        </motion.div>
      </div>
    );
  }

  if (!session) return null;

  // Show No Access page if user has no permissions at all
  if (hasNoAccess) {
    return <NoAccess />;
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Mobile Overlay */}
      <AnimatePresence>
        {sidebarOpen && isMobile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={isMobile ? { x: -300 } : false}
        animate={isMobile ? (sidebarOpen ? { x: 0 } : { x: -300 }) : {}}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className={cn(
          "fixed md:sticky top-0 left-0 z-50 h-screen w-64 flex-shrink-0",
          "bg-sidebar border-r border-sidebar-border shadow-sm"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-5 border-b border-sidebar-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center shadow-lg shadow-violet-200/30 dark:shadow-violet-900/10">
                <Store className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-sm font-bold bg-gradient-to-r from-violet-600 to-pink-600 bg-clip-text text-transparent">
                  Vibhashi
                </h1>
                <p className="text-[10px] text-sidebar-foreground/60">Boutique</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <ScrollArea className="flex-1 px-3 py-4">
            <nav className="space-y-1">
              {visibleNavItems.map((item) => {
                const isActive = pathname === item.href ||
                  (item.href !== "/" && pathname.startsWith(item.href));
                const Icon = item.icon;

                return (
                  <Link key={item.href} href={item.href} onClick={() => isMobile && setSidebarOpen(false)}>
                    <motion.div
                      whileHover={{ x: 2 }}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200",
                        isActive
                          ? "bg-gradient-to-r from-violet-50 to-pink-50 dark:from-violet-500/20 dark:to-pink-500/20 text-violet-700 dark:text-violet-300 font-medium"
                          : "text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent"
                      )}
                    >
                      <Icon className={cn(
                        "w-4.5 h-4.5 flex-shrink-0",
                        isActive ? "text-violet-500" : ""
                      )} />
                      <span>{item.label}</span>
                      {isActive && (
                        <motion.div
                          layoutId="activeTab"
                          className="ml-auto w-1.5 h-1.5 rounded-full bg-gradient-to-r from-violet-500 to-pink-500"
                        />
                      )}
                    </motion.div>
                  </Link>
                );
              })}
            </nav>
          </ScrollArea>

          {/* User Section */}
          <div className="p-4 border-t border-sidebar-border">
            <div className="flex items-center gap-3 px-3 py-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center text-white text-xs font-medium shadow-lg shadow-violet-200/30 dark:shadow-violet-900/10">
                {session.user?.name?.[0] || "A"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-sidebar-foreground truncate">
                    {session.user?.name || "User"}
                  </p>
                  <span className={`shrink-0 text-[9px] font-semibold px-1.5 py-0.5 rounded-md ${
                    userRole === "admin"
                      ? "bg-violet-100 dark:bg-violet-500/20 text-violet-600 dark:text-violet-300"
                      : "bg-gray-100 dark:bg-muted text-gray-500 dark:text-muted-foreground"
                  }`}>
                    {userRole === "admin" ? "Admin" : "Staff"}
                  </span>
                </div>
                <p className="text-xs text-sidebar-foreground/60 truncate">
                  {session.user?.email || ""}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="w-full mt-2 justify-start gap-2 text-sidebar-foreground/60 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 bg-background relative z-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-background/90 backdrop-blur-xl border-b border-border shadow-sm">
          <div className="flex items-center justify-between px-4 md:px-6 py-3">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(true)}
                className="md:hidden rounded-xl"
              >
                <Menu className="w-5 h-5" />
              </Button>
              <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
                <Store className="w-4 h-4" />
                <span>/</span>
                <span className="text-foreground font-medium">
                  {NAV_ITEMS.find((item) =>
                    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
                  )?.label || "Dashboard"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="rounded-xl relative">
                <Bell className="w-4.5 h-4.5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-pink-500 rounded-full" />
              </Button>
              <ThemeToggle />
              <Button variant="ghost" size="icon" className="rounded-xl">
                <Search className="w-4.5 h-4.5" />
              </Button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
