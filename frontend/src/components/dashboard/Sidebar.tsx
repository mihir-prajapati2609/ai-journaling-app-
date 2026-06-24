"use client";

import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useUIStore } from "@/stores/ui-store";
import {
  Home,
  BookOpen,
  Brain,
  Sparkles,
  Heart,
  Archive,
  Bot,
  Settings,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";

const NAV_ITEMS = [
  { icon: Home, label: "Home", href: "/home" },
  { icon: BookOpen, label: "Journal History", href: "/journal" },
  { icon: Search, label: "Search", href: "/search" },
  { icon: Brain, label: "Brain Insights", href: "/insights" },
  { icon: Sparkles, label: "Manifestations", href: "/manifestations" },
  { icon: Heart, label: "Emotional Patterns", href: "/patterns" },
  { icon: Archive, label: "Memory Vault", href: "/memories" },
  { icon: Bot, label: "AI Reflections", href: "/reflections" },
  { icon: Settings, label: "Settings", href: "/settings" },
];

export function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { sidebarExpanded, sidebarHovered, toggleSidebar, setSidebarHovered } =
    useUIStore();

  const isOpen = sidebarExpanded || sidebarHovered;

  return (
    <>
      {/* Mobile overlay */}
      {sidebarExpanded && (
        <motion.div
          className="fixed inset-0 z-40 md:hidden"
          style={{ background: "var(--bg-overlay)" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={toggleSidebar}
        />
      )}

      <motion.aside
        className="fixed left-0 top-0 bottom-0 z-50 flex flex-col"
        style={{
          background: "var(--bg-sidebar)",
          borderRight: "1px solid var(--border-light)",
          boxShadow: isOpen ? "var(--shadow-lg)" : "var(--shadow-sm)",
        }}
        animate={{
          width: isOpen ? 260 : 68,
        }}
        transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
        onMouseEnter={() => !sidebarExpanded && setSidebarHovered(true)}
        onMouseLeave={() => setSidebarHovered(false)}
      >
        {/* Logo area */}
        <div
          className="flex items-center h-16 px-4 border-b shrink-0"
          style={{ borderColor: "var(--border-light)" }}
        >
          {/* Book spine accent */}
          <div
            className="w-1.5 h-8 rounded-full mr-3 shrink-0"
            style={{ background: "var(--gradient-accent)" }}
          />
          <motion.span
            className="font-serif text-lg tracking-wider whitespace-nowrap overflow-hidden"
            style={{
              color: "var(--text-primary)",
              fontFamily: "var(--font-serif)",
            }}
            animate={{ opacity: isOpen ? 1 : 0, width: isOpen ? "auto" : 0 }}
            transition={{ duration: 0.2 }}
          >
            SoulBook
          </motion.span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
            const Icon = item.icon;

            return (
              <button
                key={item.href}
                onClick={() => router.push(item.href)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative"
                style={{
                  background: isActive ? "var(--accent-glow)" : "transparent",
                  color: isActive ? "var(--accent)" : "var(--text-secondary)",
                }}
                title={!isOpen ? item.label : undefined}
              >
                {/* Active indicator bar */}
                {isActive && (
                  <motion.div
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full"
                    style={{ background: "var(--accent)" }}
                    layoutId="sidebar-active"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}

                <Icon
                  className="w-5 h-5 shrink-0 transition-colors"
                  style={{
                    color: isActive ? "var(--accent)" : "var(--text-muted)",
                  }}
                />

                <motion.span
                  className="text-sm whitespace-nowrap overflow-hidden"
                  style={{ fontFamily: "var(--font-sans)" }}
                  animate={{
                    opacity: isOpen ? 1 : 0,
                    width: isOpen ? "auto" : 0,
                  }}
                  transition={{ duration: 0.15 }}
                >
                  {item.label}
                </motion.span>

                {/* Tooltip for collapsed state */}
                {!isOpen && (
                  <div
                    className="absolute left-full ml-2 px-2.5 py-1.5 rounded-lg text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50"
                    style={{
                      background: "var(--text-primary)",
                      color: "var(--bg-paper)",
                      boxShadow: "var(--shadow-md)",
                    }}
                  >
                    {item.label}
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* Collapse toggle */}
        <div className="p-3 border-t shrink-0" style={{ borderColor: "var(--border-light)" }}>
          <button
            onClick={toggleSidebar}
            className="w-full flex items-center justify-center p-2 rounded-lg transition-colors hover:opacity-80"
            style={{
              background: "var(--bg-secondary)",
              color: "var(--text-muted)",
            }}
            aria-label={sidebarExpanded ? "Collapse sidebar" : "Expand sidebar"}
          >
            {sidebarExpanded ? (
              <ChevronLeft className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>
        </div>
      </motion.aside>
    </>
  );
}
