"use client";

import { motion } from "framer-motion";
import { Bot } from "lucide-react";

export default function ReflectionsPage() {
  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1
          className="text-2xl md:text-3xl font-serif"
          style={{ color: "var(--text-primary)", fontFamily: "var(--font-serif)" }}
        >
          AI Reflections
        </h1>
        <p className="mt-1 text-sm font-serif italic" style={{ color: "var(--text-muted)" }}>
          Gentle insights from your personal companion
        </p>
      </motion.div>

      <motion.div
        className="text-center py-16"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <Bot className="w-12 h-12 mx-auto mb-4" style={{ color: "var(--border)", opacity: 0.4 }} />
        <p className="text-sm font-serif italic" style={{ color: "var(--text-muted)" }}>
          AI reflections will appear here after you save journal entries.
          <br />
          Each entry receives a three-layer analysis: summary, emotions, and psychology.
        </p>
      </motion.div>
    </div>
  );
}
