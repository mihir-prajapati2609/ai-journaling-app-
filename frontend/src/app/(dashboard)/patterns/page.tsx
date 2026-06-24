"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Heart, Activity } from "lucide-react";

export default function PatternsPage() {
  const [patterns, setPatterns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPatterns = async () => {
      try {
        const { createClient } = await import("@/utils/supabase/client");
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data } = await supabase
          .from("emotional_patterns")
          .select("*")
          .eq("user_id", user.id)
          .order("frequency", { ascending: false });

        if (data) {
          setPatterns(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPatterns();
  }, []);
  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1
          className="text-2xl md:text-3xl font-serif"
          style={{ color: "var(--text-primary)", fontFamily: "var(--font-serif)" }}
        >
          Emotional Patterns
        </h1>
        <p className="mt-1 text-sm font-serif italic" style={{ color: "var(--text-muted)" }}>
          Understanding the rhythms of your inner world
        </p>
      </motion.div>

      {loading ? (
        <div className="text-center py-16">
          <p className="text-sm font-serif italic" style={{ color: "var(--text-muted)" }}>Loading patterns...</p>
        </div>
      ) : patterns.length === 0 ? (
        <motion.div
          className="text-center py-16"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Heart className="w-12 h-12 mx-auto mb-4" style={{ color: "var(--border)", opacity: 0.4 }} />
          <p className="text-sm font-serif italic" style={{ color: "var(--text-muted)" }}>
            Your emotional patterns will appear here as you write more entries.
            <br />
            Create a few more journal entries for the AI to detect meaningful patterns.
          </p>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {patterns.map((pattern, i) => (
            <motion.div
              key={pattern.id}
              className="rounded-2xl p-6 transition-all hover:shadow-md"
              style={{
                background: "var(--bg-paper)",
                border: "1px solid var(--border-light)",
              }}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i }}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ background: "var(--bg-secondary)" }}>
                  <Activity className="w-5 h-5" style={{ color: "var(--accent)" }} />
                </div>
                <div>
                  <h3 className="font-serif text-lg" style={{ color: "var(--text-primary)" }}>{pattern.pattern_name}</h3>
                  <p className="text-xs uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                    Occurred {pattern.frequency} times
                  </p>
                </div>
              </div>
              <p className="text-sm leading-relaxed mt-2" style={{ color: "var(--text-secondary)", fontFamily: "var(--font-body)" }}>
                {pattern.description}
              </p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
