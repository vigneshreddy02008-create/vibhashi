"use client";

import { motion } from "framer-motion";
import { ShieldOff, Lock, LogOut, Store, Mail, AlertTriangle } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";

export function NoAccess() {
  const { data: session } = useSession();
  const user = session?.user as any;

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a1a] relative overflow-hidden p-4">
      {/* Premium animated background */}
      <div className="absolute inset-0">
        {/* Gradient orbs */}
        <div className="absolute top-0 -left-1/4 w-[600px] h-[600px] bg-amber-600/10 rounded-full blur-[150px] animate-pulse" />
        <div className="absolute bottom-0 -right-1/4 w-[500px] h-[500px] bg-red-600/10 rounded-full blur-[150px] animate-pulse" style={{ animationDelay: "2s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-violet-500/5 rounded-full blur-[200px]" />
        
        {/* Grid overlay */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMCAwaDQwdjQwSDB6IiBmaWxsPSJub25lIiBzdHJva2U9InJnYmEoMjUxLCAxOTEsIDM2LCAwLjAzKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9zdmc+')] opacity-30" />
        
        {/* Diagonal lines */}
        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="diagonal" patternUnits="userSpaceOnUse" width="60" height="60" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="60" stroke="rgba(251, 191, 36, 0.03)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#diagonal)" />
        </svg>
      </div>

      {/* Floating decorative elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          animate={{ y: [0, -15, 0], rotate: [0, 5, 0] }}
          transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
          className="absolute top-20 left-[10%]"
        >
          <Lock className="w-6 h-6 text-amber-500/15" />
        </motion.div>
        <motion.div
          animate={{ y: [0, -20, 0], rotate: [0, -5, 0] }}
          transition={{ repeat: Infinity, duration: 7, ease: "easeInOut", delay: 1.5 }}
          className="absolute bottom-24 right-[12%]"
        >
          <ShieldOff className="w-8 h-8 text-red-500/10" />
        </motion.div>
      </div>

      {/* Main Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
        className="w-full max-w-lg relative z-10"
      >
        {/* Card */}
        <div className="bg-white/5 backdrop-blur-2xl rounded-3xl border border-white/10 shadow-2xl shadow-black/20 overflow-hidden">
          {/* Warning Top Bar */}
          <div className="h-1.5 bg-gradient-to-r from-amber-500 via-red-500 to-rose-500" />

          <div className="p-8 sm:p-10">
            {/* Logo & Brand */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="flex items-center justify-center gap-3 mb-8"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center shadow-lg">
                <Store className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white/90">Vibhashi</h2>
                <p className="text-[10px] text-white/40">Boutique</p>
              </div>
            </motion.div>

            {/* Icon */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.25, type: "spring", stiffness: 180, damping: 15 }}
              className="mx-auto mb-6 w-24 h-24 relative"
            >
              {/* Outer ring */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-amber-500/20 to-red-500/20 animate-pulse" />
              {/* Middle ring */}
              <div className="absolute inset-2 rounded-full bg-gradient-to-br from-amber-400/30 to-red-500/30" />
              {/* Inner icon */}
              <div className="absolute inset-4 rounded-full bg-gradient-to-br from-amber-400 to-red-500 flex items-center justify-center shadow-xl shadow-red-500/30">
                <ShieldOff className="w-10 h-10 text-white" />
              </div>
            </motion.div>

            {/* Status Badge */}
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-medium mb-5"
            >
              <AlertTriangle className="w-3 h-3" />
              ACCESS RESTRICTED
            </motion.div>

            {/* Title */}
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-3xl font-bold text-white mb-2"
            >
              No Access
            </motion.h1>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
              className="text-sm text-white/50 leading-relaxed mb-8 max-w-sm mx-auto"
            >
              Your account doesn&apos;t have permission to access any modules.
              Please contact your administrator to configure your access.
            </motion.p>

            {/* User Info Box */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="rounded-2xl bg-white/5 border border-white/10 p-4 mb-6 text-left"
            >
              <p className="text-[10px] text-white/30 uppercase tracking-wider mb-2 font-medium">
                Account Information
              </p>
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500/20 to-pink-500/20 flex items-center justify-center text-xs font-medium text-white/70">
                    {user?.name?.[0]?.toUpperCase() || "?"}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white/80">{user?.name || "User"}</p>
                    <p className="text-xs text-white/40">{user?.email || ""}</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Help Box */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 }}
              className="rounded-2xl bg-amber-500/5 border border-amber-500/10 p-4 mb-6 text-left"
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Mail className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-amber-300/90">Need Help?</p>
                  <p className="text-xs text-white/40 mt-1 leading-relaxed">
                    Your administrator can update your permissions from the 
                    <span className="text-white/60"> Team Settings </span> 
                    page. Once granted, your access will update automatically.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Sign Out Button */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <Button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white font-medium shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 transition-all duration-300"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out &amp; Return to Login
              </Button>
            </motion.div>

            {/* Footer */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="mt-6 text-[9px] text-white/20 text-center"
            >
              &copy; {new Date().getFullYear()} Vibhashi Boutique &bull; All rights reserved &bull; Unauthorized access prohibited
            </motion.p>
          </div>
        </div>

        {/* Decorative corner accents */}
        <div className="absolute -top-1 -left-1 w-8 h-8 border-t-2 border-l-2 border-amber-500/30 rounded-tl-lg" />
        <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-2 border-r-2 border-red-500/30 rounded-br-lg" />
      </motion.div>
    </div>
  );
}
