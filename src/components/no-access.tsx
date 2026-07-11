"use client";

import { motion } from "framer-motion";
import { ShieldX, Lock, LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";

export function NoAccess() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-50 to-pink-50 dark:from-gray-950 dark:to-gray-900 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl shadow-violet-200/30 dark:shadow-black/30 border border-gray-100 dark:border-gray-800 p-10 text-center">
          {/* Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="mx-auto mb-6 w-20 h-20 rounded-full bg-gradient-to-br from-amber-100 to-red-100 dark:from-amber-500/20 dark:to-red-500/20 flex items-center justify-center"
          >
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-red-500 flex items-center justify-center shadow-lg shadow-red-200/50 dark:shadow-red-900/30">
              <ShieldX className="w-7 h-7 text-white" />
            </div>
          </motion.div>

          {/* Title */}
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-2xl font-bold text-gray-900 dark:text-white mb-2"
          >
            No Access
          </motion.h2>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-sm text-gray-500 dark:text-gray-400 mb-8 leading-relaxed"
          >
            Your account has not been granted access to any modules yet.
            Please contact your admin to configure your permissions.
          </motion.p>

          {/* Divider */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="border-t border-gray-100 dark:border-gray-800 pt-6"
          >
            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 text-left mb-6">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-100 to-pink-100 dark:from-violet-500/20 dark:to-pink-500/20 flex items-center justify-center flex-shrink-0">
                <Lock className="w-4 h-4 text-violet-500 dark:text-violet-300" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
                  Need help?
                </p>
                <p className="text-[10px] text-gray-400 dark:text-gray-500">
                  Your admin can update your permissions from the Team settings
                </p>
              </div>
            </div>

            {/* Sign Out Button */}
            <Button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="w-full h-11 rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white font-medium shadow-lg shadow-violet-200/30 dark:shadow-violet-900/30 transition-all duration-300"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>

            <p className="mt-4 text-[10px] text-gray-400 dark:text-gray-600">
              Vibhashi Boutique &bull; Access Restricted
            </p>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
