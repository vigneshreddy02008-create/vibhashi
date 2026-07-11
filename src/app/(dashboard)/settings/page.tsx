"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  Store,
  Image,
  Receipt,
  Bell,
  Save,
  Upload,
  Users,
  UserPlus,
  ShieldCheck,
  Shield,
  XCircle,
  CheckCircle2,
  Trash2,
  Loader2,
} from "lucide-react";
import { useFetch, mutate } from "@/lib/use-fetch";
import { PermissionsEditor } from "@/components/permissions-editor";

export default function SettingsPage() {
  const [saving, setSaving] = useState(false);

  const [business, setBusiness] = useState({
    businessName: "Vibhashi Boutique",
    address: "",
    phone: "",
    email: "",
    gstNumber: "",
    logoUrl: "",
  });

  const [invoiceSettings, setInvoiceSettings] = useState({
    invoicePrefix: "INV",
    invoiceNextNumber: 1,
    taxRate: 0,
    currency: "₹",
    enableGst: true,
    enableCoupons: true,
    thermalPrinterEnabled: false,
    lowStockThreshold: 10,
  });

  const { data: settingsResp, isLoading: settingsLoading } = useFetch<{ settings: any }>("/api/settings");

  useEffect(() => {
    const s = settingsResp?.settings;
    if (s) {
      setBusiness({
        businessName: s.businessName || "Vibhashi Boutique",
        address: s.address || "",
        phone: s.phone || "",
        email: s.email || "",
        gstNumber: s.gstNumber || "",
        logoUrl: s.logoUrl || "",
      });
      setInvoiceSettings({
        invoicePrefix: s.invoicePrefix || "INV",
        invoiceNextNumber: s.invoiceNextNumber || 1,
        taxRate: s.taxRate || 0,
        currency: s.currency || "₹",
        enableGst: s.enableGst ?? true,
        enableCoupons: s.enableCoupons ?? true,
        thermalPrinterEnabled: s.thermalPrinterEnabled || false,
        lowStockThreshold: s.lowStockThreshold || 10,
      });
    }
  }, [settingsResp]);

  const { data: usersResp, isLoading: usersLoading } = useFetch<{ users: any[] }>("/api/users");
  const users = usersResp?.users || [];

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...business,
          ...invoiceSettings,
        }),
      });
      if (res.ok) {
        toast.success("Settings saved successfully!");
        mutate("/api/settings");
      } else {
        toast.error("Failed to save settings");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = () => {
    const url = prompt("Enter image URL for your logo:");
    if (url) {
      setBusiness({ ...business, logoUrl: url });
      toast.success("Logo URL added");
    }
  };

  // Users Management
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({ name: "", email: "", role: "staff" });
  const [permEditorUser, setPermEditorUser] = useState<any>(null);

  const handleAddUser = async () => {
    if (!newUser.email) {
      toast.error("Email is required");
      return;
    }
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser),
      });
      if (res.ok) {
        toast.success("User added successfully");
        setShowAddUser(false);
        setNewUser({ name: "", email: "", role: "staff" });
        mutate("/api/users");
      } else {
        const data = await res.json();
        toast.error(data.error || "Failed to add user");
      }
    } catch {
      toast.error("Failed to add user");
    }
  };

  const handleToggleActive = async (user: any) => {
    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !user.isActive }),
      });
      if (res.ok) {
        toast.success(`User ${user.isActive ? "deactivated" : "activated"}`);
        mutate("/api/users");
      }
    } catch {}
  };

  const handleDeleteUser = async (user: any) => {
    if (!confirm(`Are you sure you want to delete ${user.email}?`)) return;
    try {
      const res = await fetch(`/api/users/${user.id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("User deleted");
        mutate("/api/users");
      } else {
        const data = await res.json();
        toast.error(data.error || "Failed to delete user");
      }
    } catch {}
  };

  const loading = settingsLoading;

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
            Settings
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Configure your boutique settings
          </p>
        </div>
        <Button onClick={handleSave} disabled={saving} className="rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white shadow-lg shadow-violet-200 dark:shadow-violet-900/30">
          {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</> : <><Save className="w-4 h-4 mr-2" /> Save Changes</>}
        </Button>
      </div>

      <Tabs defaultValue="business" className="space-y-6">
        <TabsList className="rounded-xl bg-white dark:bg-card border border-gray-100 dark:border-border p-1">
          <TabsTrigger value="business" className="rounded-lg data-[state=active]:bg-violet-50 dark:data-[state=active]:bg-violet-500/20">
            <Store className="w-4 h-4 mr-2" /> Business
          </TabsTrigger>
          <TabsTrigger value="invoice" className="rounded-lg data-[state=active]:bg-violet-50 dark:data-[state=active]:bg-violet-500/20">
            <Receipt className="w-4 h-4 mr-2" /> Invoice
          </TabsTrigger>
          <TabsTrigger value="notifications" className="rounded-lg data-[state=active]:bg-violet-50 dark:data-[state=active]:bg-violet-500/20">
            <Bell className="w-4 h-4 mr-2" /> Alerts
          </TabsTrigger>
          <TabsTrigger value="users" className="rounded-lg data-[state=active]:bg-violet-50 dark:data-[state=active]:bg-violet-500/20">
            <Users className="w-4 h-4 mr-2" /> Team
          </TabsTrigger>
        </TabsList>

        <TabsContent value="business">
          <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Business Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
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
                  <Button variant="outline" className="rounded-xl" onClick={handleLogoUpload}>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Logo
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2">
                    Paste an image URL or use a public hosting service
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

        <TabsContent value="users">
          <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg font-semibold">Team Members</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  Manage who can access the boutique dashboard
                </p>
              </div>
              <Dialog open={showAddUser} onOpenChange={setShowAddUser}>
                <DialogTrigger>
                  <button className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white px-4 py-2 text-sm font-medium shadow-lg shadow-violet-200/30 transition-all duration-200">
                    <UserPlus className="w-4 h-4 mr-2" /> Add Member
                  </button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Add Team Member</DialogTitle>
                    <DialogDescription>
                      Add a team member. They will sign in using their Google account.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div><Label>Name</Label><Input placeholder="Enter name" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} className="rounded-xl" /></div>
                    <div><Label>Email</Label><Input type="email" placeholder="Enter email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} className="rounded-xl" required /></div>
                    <div className="rounded-xl bg-violet-50 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/20 p-3">
                      <p className="text-xs text-violet-700 dark:text-violet-300 flex items-center gap-1.5">
                        <svg className="w-3.5 h-3.5 flex-shrink-0" viewBox="0 0 24 24" fill="none">
                          <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="currentColor" strokeWidth="2"/>
                          <path d="M12 16V12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                          <path d="M12 8H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                        </svg>
                        This member will sign in with <strong>Google</strong> using this email. No password needed.
                      </p>
                    </div>
                    <div>
                      <Label>Role</Label>
                      <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                        className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none">
                        <option value="staff">Staff</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowAddUser(false)} className="rounded-xl">Cancel</Button>
                    <Button onClick={handleAddUser} className="rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 text-white">
                      <UserPlus className="w-4 h-4 mr-2" /> Add User
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {usersLoading ? (
                <div className="space-y-3">{[...Array(3)].map((_, i) => (<div key={i} className="h-16 rounded-xl bg-muted/30 animate-pulse" />))}</div>
              ) : users.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Users className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
                  <p className="text-sm">No team members yet</p>
                  <p className="text-xs mt-1">Click "Add Member" to invite someone</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {users.map((user: any, index: number) => (
                    <motion.div key={user.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}
                      className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-muted/50 hover:bg-gray-100 dark:hover:bg-accent transition-all group">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-100 to-pink-100 dark:from-violet-500/20 dark:to-pink-500/20 flex items-center justify-center text-sm font-semibold text-violet-600 dark:text-violet-300">
                          {user.name?.[0]?.toUpperCase() || user.email[0].toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium">{user.name || "Unnamed"}</p>
                            {user.role === "admin" ? (
                              <Badge variant="secondary" className="text-[10px] bg-violet-100 dark:bg-violet-500/20 text-violet-600 dark:text-violet-300">
                                <ShieldCheck className="w-3 h-3 mr-0.5" /> Admin
                              </Badge>
                            ) : (<Badge variant="ghost" className="text-[10px]">Staff</Badge>)}
                            {!user.isActive && (<Badge variant="destructive" className="text-[10px]">Inactive</Badge>)}
                          </div>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {user.role !== "admin" && (
                          <Button variant="ghost" size="sm" onClick={() => setPermEditorUser(user)} className="rounded-xl text-xs h-8">
                            <Shield className="w-3.5 h-3.5 mr-1 text-violet-500" />Permissions
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" onClick={() => handleToggleActive(user)} className="rounded-xl text-xs h-8">
                          {user.isActive ? <><XCircle className="w-3.5 h-3.5 mr-1 text-amber-500" />Deactivate</> : <><CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-500" />Activate</>}
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteUser(user)} className="rounded-xl text-xs h-8 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10">
                          <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      {/* Permissions Editor Dialog */}
      <PermissionsEditor
        user={permEditorUser || { id: "", role: "staff" }}
        open={!!permEditorUser}
        onOpenChange={(open) => {
          if (!open) setPermEditorUser(null);
        }}
        onSaved={() => {
          mutate("/api/users");
        }}
      />
    </motion.div>
  );
}
