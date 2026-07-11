"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  ShieldCheck,
  LayoutDashboard,
  Receipt,
  ShoppingBag,
  Users,
  FileText,
  Ticket,
  Package,
  BarChart3,
  Settings,
  UserCog,
} from "lucide-react";
import { ALL_PERMISSIONS, STAFF_DEFAULT_PERMISSIONS, type Permission, type Permissions } from "@/lib/permissions";

const PERMISSION_ICONS: Record<Permission, any> = {
  dashboard: LayoutDashboard,
  billing: Receipt,
  products: ShoppingBag,
  customers: Users,
  invoices: FileText,
  coupons: Ticket,
  inventory: Package,
  reports: BarChart3,
  settings: Settings,
  team: UserCog,
};

const PERMISSION_LABELS: Record<Permission, string> = {
  dashboard: "Dashboard",
  billing: "Billing",
  products: "Products",
  customers: "Customers",
  invoices: "Invoices",
  coupons: "Coupons",
  inventory: "Inventory",
  reports: "Reports",
  settings: "Settings",
  team: "Team Management",
};

interface PermissionsEditorProps {
  user: {
    id: string;
    name?: string | null;
    email?: string | null;
    role: string;
    permissions?: Record<string, boolean> | null;
  };
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}

export function PermissionsEditor({ user, open, onOpenChange, onSaved }: PermissionsEditorProps) {
  const [perms, setPerms] = useState<Permissions>(() => {
    // Start from defaults, merge in existing permissions
    const existing = user.permissions || {};
    return {
      ...STAFF_DEFAULT_PERMISSIONS,
      ...existing,
    } as Permissions;
  });

  const [saving, setSaving] = useState(false);

  const handleToggle = (permission: Permission) => {
    setPerms((prev) => ({ ...prev, [permission]: !prev[permission] }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ permissions: perms }),
      });
      if (res.ok) {
        toast.success("Permissions updated successfully!");
        onSaved();
        onOpenChange(false);
      } else {
        const data = await res.json();
        toast.error(data.error || "Failed to update permissions");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const handleSelectAll = () => {
    const allTrue = Object.fromEntries(
      ALL_PERMISSIONS.map((p) => [p, true])
    ) as Permissions;
    setPerms(allTrue);
  };

  const handleSelectNone = () => {
    const allFalse = Object.fromEntries(
      ALL_PERMISSIONS.map((p) => [p, false])
    ) as Permissions;
    setPerms(allFalse);
  };

  const handleResetDefaults = () => {
    setPerms({ ...STAFF_DEFAULT_PERMISSIONS });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-violet-500" />
            Permissions: {user.name || user.email || "User"}
          </DialogTitle>
          <DialogDescription>
            Configure which modules this team member can access.
            Changes take effect immediately.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-1">
          {/* Quick actions */}
          <div className="flex items-center gap-2 mb-3">
            <Button variant="outline" size="sm" onClick={handleSelectAll} className="rounded-lg text-xs h-8">
              Select All
            </Button>
            <Button variant="outline" size="sm" onClick={handleSelectNone} className="rounded-lg text-xs h-8">
              Clear All
            </Button>
            <Button variant="outline" size="sm" onClick={handleResetDefaults} className="rounded-lg text-xs h-8">
              Reset Default
            </Button>
          </div>

          <div className="max-h-[350px] overflow-y-auto space-y-1 rounded-xl">
            {ALL_PERMISSIONS.map((permission) => {
              const Icon = PERMISSION_ICONS[permission];
              const isEnabled = perms[permission];
              return (
                <motion.div
                  key={permission}
                  layout
                  className={`flex items-center justify-between p-3 rounded-xl transition-colors ${
                    isEnabled
                      ? "bg-violet-50 dark:bg-violet-500/10"
                      : "bg-gray-50 dark:bg-muted/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      isEnabled
                        ? "bg-violet-100 dark:bg-violet-500/20 text-violet-600 dark:text-violet-300"
                        : "bg-gray-100 dark:bg-muted text-gray-400 dark:text-muted-foreground"
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <Label
                        htmlFor={`perm-${permission}`}
                        className="text-sm font-medium cursor-pointer"
                      >
                        {PERMISSION_LABELS[permission]}
                      </Label>
                    </div>
                  </div>
                  <Switch
                    id={`perm-${permission}`}
                    checked={isEnabled}
                    onCheckedChange={() => handleToggle(permission)}
                  />
                </motion.div>
              );
            })}
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl">
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={saving}
            className="rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white"
          >
            {saving ? "Saving..." : "Save Permissions"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
