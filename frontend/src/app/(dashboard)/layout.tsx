"use client";

import { motion } from "framer-motion";
import { PenLine } from "lucide-react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { useUIStore } from "@/stores/ui-store";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { sidebarExpanded, sidebarHovered } = useUIStore();
  const isOpen = sidebarExpanded || sidebarHovered;

  return (
    <div className="min-h-screen" style={{ background: "var(--bg-primary)" }}>
      <Sidebar />

      {/* Main content area — shifts based on sidebar width */}
      <motion.main
        className="min-h-screen transition-all duration-300"
        animate={{
          marginLeft: isOpen ? 260 : 68,
        }}
        transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <div className="max-w-5xl mx-auto px-6 md:px-10 py-8">
          {children}
        </div>
      </motion.main>

      {/* Floating Quick Write Button */}
      <motion.button
        onClick={() => router.push("/journal/new")}
        className="fixed bottom-8 right-8 z-40 flex items-center gap-2.5 py-3.5 px-6 rounded-2xl transition-all duration-300 hover:shadow-xl active:scale-95 group"
        style={{
          background: "var(--gradient-accent)",
          color: "var(--text-on-accent)",
          boxShadow: "var(--shadow-lg)",
        }}
        initial={{ opacity: 0, y: 20, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
        whileHover={{ scale: 1.03, y: -2 }}
        whileTap={{ scale: 0.97 }}
        aria-label="Write Today's Page"
      >
        <PenLine className="w-5 h-5" />
        <span
          className="text-sm font-medium tracking-wider hidden md:inline"
          style={{ fontFamily: "var(--font-sans)" }}
        >
          Write Today&apos;s Page
        </span>

        {/* Glow ring animation */}
        <motion.div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            border: "2px solid var(--accent-soft)",
            opacity: 0,
          }}
          animate={{
            opacity: [0, 0.5, 0],
            scale: [1, 1.08, 1.15],
          }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.button>
    </div>
  );
}
