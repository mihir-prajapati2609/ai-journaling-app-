"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useUIStore } from "@/stores/ui-store";
import { Check, Globe, Palette, Shield, Download, Trash2, LogOut, User } from "lucide-react";

const THEMES = [
  { id: "classic-paper" as const, name: "Classic Paper", desc: "Warm parchment, golden accents" },
  { id: "midnight-library" as const, name: "Midnight Library", desc: "Deep navy, antique gold" },
  { id: "autumn-journal" as const, name: "Autumn Journal", desc: "Burnt orange, forest green" },
];

const LANGUAGES = [
  { id: "english", label: "English" },
  { id: "hinglish", label: "Hinglish" },
  { id: "both", label: "Both" },
];

export default function SettingsPage() {
  const router = useRouter();
  const { theme, setTheme } = useUIStore();

  const handleLogout = async () => {
    try {
      const { createClient } = await import("@/utils/supabase/client");
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/login");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <div className="space-y-8 max-w-2xl">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1
          className="text-2xl md:text-3xl font-serif"
          style={{ color: "var(--text-primary)", fontFamily: "var(--font-serif)" }}
        >
          Settings
        </h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
          Personalize your sanctuary
        </p>
      </motion.div>

      {/* Theme Selection */}
      <motion.section
        className="rounded-2xl overflow-hidden"
        style={{ background: "var(--bg-paper)", border: "1px solid var(--border-light)" }}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="px-6 py-5 border-b" style={{ borderColor: "var(--border-light)" }}>
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4" style={{ color: "var(--accent)" }} />
            <h3 className="text-base font-serif" style={{ color: "var(--text-primary)", fontFamily: "var(--font-serif)" }}>
              Atmosphere
            </h3>
          </div>
        </div>
        <div className="p-4 space-y-2">
          {THEMES.map((t) => (
            <button
              key={t.id}
              onClick={() => setTheme(t.id)}
              className="w-full text-left p-4 rounded-xl transition-all duration-300"
              style={{
                background: theme === t.id ? "var(--accent-glow)" : "transparent",
                border: `1.5px solid ${theme === t.id ? "var(--accent)" : "var(--border-light)"}`,
              }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{t.name}</p>
                  <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{t.desc}</p>
                </div>
                {theme === t.id && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-6 h-6 rounded-full flex items-center justify-center"
                    style={{ background: "var(--accent)" }}
                  >
                    <Check className="w-3.5 h-3.5" style={{ color: "var(--text-on-accent)" }} />
                  </motion.div>
                )}
              </div>
            </button>
          ))}
        </div>
      </motion.section>

      {/* Language */}
      <motion.section
        className="rounded-2xl overflow-hidden"
        style={{ background: "var(--bg-paper)", border: "1px solid var(--border-light)" }}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="px-6 py-5 border-b" style={{ borderColor: "var(--border-light)" }}>
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4" style={{ color: "var(--accent)" }} />
            <h3 className="text-base font-serif" style={{ color: "var(--text-primary)", fontFamily: "var(--font-serif)" }}>
              Language Preference
            </h3>
          </div>
        </div>
        <div className="p-4 space-y-2">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.id}
              className="w-full text-left p-3 rounded-xl transition-all"
              style={{
                background: "transparent",
                border: "1.5px solid var(--border-light)",
              }}
            >
              <p className="text-sm" style={{ color: "var(--text-primary)" }}>{lang.label}</p>
            </button>
          ))}
        </div>
      </motion.section>

      {/* Privacy & Data */}
      <motion.section
        className="rounded-2xl overflow-hidden"
        style={{ background: "var(--bg-paper)", border: "1px solid var(--border-light)" }}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div className="px-6 py-5 border-b" style={{ borderColor: "var(--border-light)" }}>
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4" style={{ color: "var(--accent)" }} />
            <h3 className="text-base font-serif" style={{ color: "var(--text-primary)", fontFamily: "var(--font-serif)" }}>
              Privacy & Data
            </h3>
          </div>
        </div>
        <div className="p-4 space-y-3">
          <button
            className="w-full text-left flex items-center gap-3 p-3 rounded-xl transition-all hover:opacity-80"
            style={{ background: "var(--bg-secondary)", border: "1px solid var(--border-light)" }}
          >
            <Download className="w-4 h-4" style={{ color: "var(--accent)" }} />
            <div>
              <p className="text-sm" style={{ color: "var(--text-primary)" }}>Export All Journals</p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>Download your complete journal history</p>
            </div>
          </button>
          <button
            className="w-full text-left flex items-center gap-3 p-3 rounded-xl transition-all hover:opacity-80"
            style={{ background: "var(--bg-secondary)", border: "1px solid var(--border-light)" }}
          >
            <Trash2 className="w-4 h-4" style={{ color: "var(--accent-warm)" }} />
            <div>
              <p className="text-sm" style={{ color: "var(--text-primary)" }}>Delete All Data</p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>Permanently remove all your data</p>
            </div>
          </button>
        </div>
      </motion.section>

      {/* Account */}
      <motion.section
        className="rounded-2xl overflow-hidden"
        style={{ background: "var(--bg-paper)", border: "1px solid var(--border-light)" }}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="px-6 py-5 border-b" style={{ borderColor: "var(--border-light)" }}>
          <div className="flex items-center gap-2">
            <User className="w-4 h-4" style={{ color: "var(--accent)" }} />
            <h3 className="text-base font-serif" style={{ color: "var(--text-primary)", fontFamily: "var(--font-serif)" }}>
              Account
            </h3>
          </div>
        </div>
        <div className="p-4 space-y-3">
          <button
            onClick={handleLogout}
            className="w-full text-left flex items-center gap-3 p-3 rounded-xl transition-all hover:opacity-80"
            style={{ background: "var(--bg-secondary)", border: "1px solid var(--border-light)" }}
          >
            <LogOut className="w-4 h-4" style={{ color: "var(--text-primary)" }} />
            <div>
              <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>Log Out</p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>Sign out of your sanctuary</p>
            </div>
          </button>
        </div>
      </motion.section>
    </div>
  );
}
