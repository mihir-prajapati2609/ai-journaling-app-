"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Archive, Star, Award, Lightbulb, Heart } from "lucide-react";

// Memories will be fetched from database

export default function MemoriesPage() {
  const [memories, setMemories] = useState<any[]>([]);

  useEffect(() => {
    const fetchMemories = async () => {
      try {
        const { createClient } = await import("@/utils/supabase/client");
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data } = await supabase
          .from("memory_vault")
          .select("*")
          .eq("user_id", user.id)
          .order("importance_score", { ascending: false });

        if (data) {
          const mapped = data.map((m: any) => {
            let Icon = Star;
            if (m.category === 'breakthrough' || m.category === 'major-lesson') Icon = Lightbulb;
            if (m.category === 'relationship') Icon = Heart;
            if (m.category === 'big-win') Icon = Award;
            
            return {
              id: m.id,
              title: m.title,
              significance: m.significance,
              category: m.category ? m.category.replace("-", " ") : "Memory",
              date: m.event_date ? new Date(m.event_date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : new Date(m.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
              importance: m.importance_score,
              icon: Icon
            };
          });
          setMemories(mapped);
        }
      } catch (err) {
        console.error("Failed to fetch memories", err);
      }
    };
    fetchMemories();
  }, []);

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1
          className="text-2xl md:text-3xl font-serif"
          style={{ color: "var(--text-primary)", fontFamily: "var(--font-serif)" }}
        >
          Memory Vault
        </h1>
        <p className="mt-1 text-sm font-serif italic" style={{ color: "var(--text-muted)" }}>
          Moments that shaped who you are
        </p>
      </motion.div>

      <div className="space-y-4">
        {memories.length === 0 ? (
          <div className="text-center py-10" style={{ color: "var(--text-muted)" }}>
            <p className="text-sm font-serif">Your memory vault is empty. Keep journaling to build your vault.</p>
          </div>
        ) : memories.map((memory, i) => {
          const Icon = memory.icon;
          return (
            <motion.div
              key={memory.id}
              className="rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-lg cursor-pointer"
              style={{
                background: "var(--bg-paper)",
                border: "1px solid var(--border-light)",
              }}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ x: 4 }}
            >
              <div className="p-6 flex gap-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: "var(--accent-glow)" }}
                >
                  <Icon className="w-5 h-5" style={{ color: "var(--accent)" }} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] tracking-wider uppercase"
                      style={{ background: "var(--accent-glow)", color: "var(--accent)" }}
                    >
                      {memory.category}
                    </span>
                    <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                      {memory.date}
                    </span>
                  </div>
                  <h3
                    className="text-base font-serif font-medium mb-1"
                    style={{ color: "var(--text-primary)", fontFamily: "var(--font-serif)" }}
                  >
                    {memory.title}
                  </h3>
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: "var(--text-secondary)", fontFamily: "var(--font-body)" }}
                  >
                    {memory.significance}
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
