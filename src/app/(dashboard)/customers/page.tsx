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
  Users,
  Plus,
  Search,
  Phone,
  IndianRupee,
  ShoppingBag,
  Clock,
  TrendingUp,
} from "lucide-react";
import { formatCurrency } from "@/lib/format";

interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  totalSpent: number;
  visitCount: number;
  lastVisitAt: string;
}

const DEMO_CUSTOMERS: Customer[] = [
  { id: "1", name: "Priya Sharma", phone: "9876543210", email: "priya@email.com", totalSpent: 45000, visitCount: 12, lastVisitAt: "2026-07-05" },
  { id: "2", name: "Anjali Patel", phone: "9876543211", email: "anjali@email.com", totalSpent: 28000, visitCount: 8, lastVisitAt: "2026-07-03" },
  { id: "3", name: "Ritu Singh", phone: "9876543212", email: "ritu@email.com", totalSpent: 12500, visitCount: 3, lastVisitAt: "2026-06-28" },
];

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>(DEMO_CUSTOMERS);
  const [searchQuery, setSearchQuery] = useState("");
  const [showDialog, setShowDialog] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "" });

  const filteredCustomers = customers.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone.includes(searchQuery)
  );

  const handleAddCustomer = () => {
    if (!form.name || !form.phone) {
      toast.error("Name and phone are required");
      return;
    }
    const newCustomer: Customer = {
      id: crypto.randomUUID(),
      name: form.name,
      phone: form.phone,
      email: form.email,
      totalSpent: 0,
      visitCount: 0,
      lastVisitAt: new Date().toISOString().split("T")[0],
    };
    setCustomers([...customers, newCustomer]);
    setShowDialog(false);
    setForm({ name: "", phone: "", email: "" });
    toast.success("Customer added");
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
            Customers
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your customer relationships
          </p>
        </div>
        <Button onClick={() => setShowDialog(true)} className="rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white shadow-lg shadow-violet-200 dark:shadow-violet-900/30">
          <Plus className="w-4 h-4 mr-2" />
          Add Customer
        </Button>
      </div>

      <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search customers by name or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 rounded-xl"
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredCustomers.map((customer) => (
          <motion.div
            key={customer.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ y: -2 }}
          >
            <Card className="border-0 shadow-lg shadow-black/5 rounded-2xl hover:shadow-xl transition-all duration-300">
              <div className="h-2 bg-gradient-to-r from-pink-500 to-violet-500 rounded-t-2xl" />
              <CardContent className="p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-100 to-pink-100 dark:from-violet-500/20 dark:to-pink-500/20 flex items-center justify-center text-lg font-bold text-violet-600 dark:text-violet-300">
                    {customer.name[0]}
                  </div>
                  <div>
                    <h3 className="font-semibold">{customer.name}</h3>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Phone className="w-3 h-3" />
                      {customer.phone}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-2 rounded-lg bg-violet-50 dark:bg-violet-500/10">
                    <IndianRupee className="w-4 h-4 mx-auto text-violet-500" />
                    <p className="text-xs font-medium mt-1">{formatCurrency(customer.totalSpent)}</p>
                    <p className="text-[10px] text-muted-foreground">Total</p>
                  </div>
                  <div className="p-2 rounded-lg bg-pink-50 dark:bg-pink-500/10">
                    <ShoppingBag className="w-4 h-4 mx-auto text-pink-500" />
                    <p className="text-xs font-medium mt-1">{customer.visitCount}</p>
                    <p className="text-[10px] text-muted-foreground">Visits</p>
                  </div>
                  <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-500/10">
                    <Clock className="w-4 h-4 mx-auto text-amber-500" />
                    <p className="text-xs font-medium mt-1">{customer.lastVisitAt}</p>
                    <p className="text-[10px] text-muted-foreground">Last</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Add Customer</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Name *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl mt-1" />
            </div>
            <div>
              <Label>Phone *</Label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded-xl mt-1" />
            </div>
            <div>
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded-xl mt-1" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)} className="rounded-xl">Cancel</Button>
            <Button onClick={handleAddCustomer} className="rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 text-white">Add</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
