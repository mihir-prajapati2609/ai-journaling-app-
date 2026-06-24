"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Filter,
  ArrowRight,
  BookOpen,
} from "lucide-react";
import { getMoodConfig } from "@/lib/moods";

// Entries will be fetched from the database
export default function JournalHistoryPage() {
  const router = useRouter();
  const [entries, setEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterMood, setFilterMood] = useState<string | null>(null);

  useEffect(() => {
    const fetchEntries = async () => {
      try {
        const { createClient } = await import("@/utils/supabase/client");
        const supabase = createClient();
        
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data, error } = await supabase
          .from("journal_entries")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (error || !data) throw error;

        const mapped = data.map((e: any) => {
          const dt = new Date(e.created_at);
          const now = new Date();
          const isToday = dt.toDateString() === now.toDateString();
          const isYesterday = new Date(new Date().setDate(now.getDate() - 1)).toDateString() === dt.toDateString();
          
          let dayLabel = dt.toLocaleDateString("en-US", { weekday: "long" });
          if (isToday) dayLabel = "Today";
          else if (isYesterday) dayLabel = "Yesterday";

          const moodConfig = getMoodConfig(e.mood);

          return {
            id: e.id,
            date: dt.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
            dayLabel,
            title: e.title || "Journal Entry",
            preview: (e.raw_text || "").substring(0, 150) + "...",
            mood: moodConfig.label,
            moodValue: moodConfig.value,
            color: moodConfig.color,
            emotions: [], // Will be extracted by AI backend later
            wordCount: (e.raw_text || "").split(/\s+/).filter((w: string) => w.length > 0).length,
          };
        });

        setEntries(mapped);
      } catch (err) {
        console.error("Failed to fetch entries", err);
      } finally {
        setLoading(false);
      }
    };
    fetchEntries();
  }, []);

  const filteredEntries = filterMood
    ? entries.filter((e) => e.mood === filterMood)
    : entries;

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        className="flex items-center justify-between"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div>
          <h1
            className="text-2xl md:text-3xl font-serif"
            style={{
              color: "var(--text-primary)",
              fontFamily: "var(--font-serif)",
            }}
          >
            Your Journal
          </h1>
          <p
            className="text-sm"
            style={{ color: "var(--text-muted)" }}
          >
            {entries.length} pages written
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            className="flex items-center gap-1.5 py-2 px-3 rounded-lg text-xs transition-all hover:opacity-80"
            style={{
              background: "var(--bg-paper)",
              border: "1px solid var(--border-light)",
              color: "var(--text-secondary)",
            }}
          >
            <Calendar className="w-3.5 h-3.5" />
            Date Range
          </button>
          <button
            className="flex items-center gap-1.5 py-2 px-3 rounded-lg text-xs transition-all hover:opacity-80"
            style={{
              background: filterMood ? "var(--accent-glow)" : "var(--bg-paper)",
              border: `1px solid ${filterMood ? "var(--accent)" : "var(--border-light)"}`,
              color: filterMood ? "var(--accent)" : "var(--text-secondary)",
            }}
            onClick={() => setFilterMood(filterMood ? null : "reflective")}
          >
            <Filter className="w-3.5 h-3.5" />
            Filter
          </button>
        </div>
      </motion.div>

      {/* Timeline */}
      <div className="relative">
        {/* Timeline line */}
        <div
          className="absolute left-6 top-0 bottom-0 w-px hidden md:block"
          style={{ background: "var(--border-light)" }}
        />

        <div className="space-y-4">
          {filteredEntries.map((entry, i) => {
            const moodConfig = getMoodConfig(entry.moodValue);
            const Icon = moodConfig.icon;
            return (
              <motion.div
                key={entry.id}
                className="relative md:pl-16"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
              >
                {/* Timeline dot */}
                <div
                  className="absolute left-[18px] top-6 w-3 h-3 rounded-full border-2 hidden md:block z-10"
                  style={{
                    background: "var(--bg-paper)",
                    borderColor: entry.color,
                  }}
                />

                <div
                  className="rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-lg cursor-pointer group"
                  style={{
                    background: "var(--bg-paper)",
                    border: "1px solid var(--border-light)",
                  }}
                  onClick={() => router.push(`/journal/${entry.id}`)}
                >
                  <div className="p-5 md:p-6 flex flex-col sm:flex-row gap-5">
                    {/* Left Column: Date & Mood */}
                    <div className="sm:w-40 shrink-0 flex flex-row sm:flex-col items-center sm:items-start justify-between sm:justify-start gap-4 sm:gap-2">
                      <div>
                        <h4
                          className="font-serif text-lg leading-tight"
                          style={{ color: "var(--text-primary)" }}
                        >
                          {entry.dayLabel}
                        </h4>
                        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                          {entry.date}
                        </p>
                      </div>

                      {/* Mood Icon Badge */}
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                          style={{ background: "var(--bg-secondary)", border: "1px solid var(--border-light)" }}
                        >
                          <Icon className="w-4 h-4" style={{ color: entry.color }} />
                        </div>
                        <span
                          className="px-2 py-0.5 rounded-full text-[10px] tracking-wider uppercase hidden sm:inline-block"
                          style={{
                            background: "var(--bg-secondary)",
                            color: entry.color,
                            border: "1px solid var(--border-light)"
                          }}
                        >
                          {entry.mood}
                        </span>
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      {/* Title */}
                      <h3
                        className="text-base font-medium mb-1.5 font-serif"
                        style={{
                          color: "var(--text-primary)",
                          fontFamily: "var(--font-serif)",
                        }}
                      >
                        {entry.title}
                      </h3>

                      {/* Preview */}
                      <p
                        className="text-sm leading-relaxed line-clamp-2"
                        style={{
                          color: "var(--text-secondary)",
                          fontFamily: "var(--font-body)",
                        }}
                      >
                        {entry.preview}
                      </p>

                      {/* Bottom meta */}
                      <div className="flex items-center justify-between mt-3">
                        <span className="flex items-center gap-1 text-[11px]" style={{ color: "var(--text-muted)" }}>
                          <BookOpen className="w-3 h-3" />
                          {entry.wordCount} words
                        </span>
                        <ArrowRight
                          className="w-4 h-4 shrink-0 opacity-0 group-hover:opacity-50 transition-all group-hover:translate-x-1"
                          style={{ color: "var(--text-muted)" }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
