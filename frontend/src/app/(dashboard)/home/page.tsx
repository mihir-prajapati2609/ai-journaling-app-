"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Flame,
  TrendingUp,
  Calendar,
  ArrowRight,
  Quote,
} from "lucide-react";
import { getGreeting } from "@/lib/utils";
import { getMoodConfig } from "@/lib/moods";
import { BreathingExercise } from "@/components/dashboard/BreathingExercise";
import { Wind } from "lucide-react";

// Quotes and entries will be fetched from the database

export default function HomePage() {
  const router = useRouter();
  const [greeting, setGreeting] = useState("");
  const [currentQuote, setCurrentQuote] = useState({ text: "Gathering wisdom...", author: "Universe" });
  const [showBreathing, setShowBreathing] = useState(false);

  const [recentEntries, setRecentEntries] = useState<any[]>([]);
  const [totalEntries, setTotalEntries] = useState(0);
  const [thisWeek, setThisWeek] = useState(0);
  const [sinceDate, setSinceDate] = useState("-");

  useEffect(() => {
    setGreeting(getGreeting());

    const fetchStats = async () => {
      try {
        const { createClient } = await import("@/utils/supabase/client");
        const supabase = createClient();

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Fetch quotes
        const { data: quotesData } = await supabase.from("quotes").select("*");
        if (quotesData && quotesData.length > 0) {
          const dayOfYear = Math.floor(
            (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
          );
          const dailyQuote = quotesData[dayOfYear % quotesData.length];
          setCurrentQuote({
            text: dailyQuote.text_en || dailyQuote.text_hi,
            author: dailyQuote.author
          });
        }

        const { data: entries, error } = await supabase
          .from("journal_entries")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (error || !entries) return;

        setTotalEntries(entries.length);

        if (entries.length > 0) {
          const oldestEntry = new Date(entries[entries.length - 1].created_at);
          setSinceDate(oldestEntry.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }));
        }

        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

        const recent = entries.filter((e: any) => new Date(e.created_at) > oneWeekAgo);
        setThisWeek(recent.length);

        setRecentEntries(entries.slice(0, 3).map((e: any) => {
          const moodConfig = getMoodConfig(e.mood);
          return {
            id: e.id,
            date: new Date(e.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
            preview: (e.raw_text || "").substring(0, 80) + "...",
            mood: moodConfig.label,
            color: moodConfig.color,
            moodValue: moodConfig.value,
          };
        }));
      } catch (err) {
        console.error("Failed to fetch dashboard stats:", err);
      }
    };

    fetchStats();
  }, []);

  const stats = [
    { icon: Flame, label: "Day Streak", value: "0", color: "var(--accent-warm)" }, // TODO: Streak logic
    { icon: BookOpen, label: "Total Entries", value: totalEntries.toString(), color: "var(--accent)" },
    { icon: TrendingUp, label: "This Week", value: thisWeek.toString(), color: "var(--mood-peaceful)" },
    { icon: Calendar, label: "Since", value: sinceDate, color: "var(--mood-reflective)" },
  ];

  return (
    <div className="space-y-8 md:space-y-10">
      {/* Personal Welcome */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1
          className="text-3xl md:text-4xl font-serif font-light"
          style={{
            color: "var(--text-primary)",
            fontFamily: "var(--font-serif)",
          }}
        >
          {greeting}, <span style={{ color: "var(--accent)" }}>Mihir</span>.
        </h1>
        <p
          className="mt-2 text-base font-serif italic"
          style={{ color: "var(--text-muted)", fontFamily: "var(--font-serif)" }}
        >
          Your story continues today.
        </p>
      </motion.section>

      {/* Nervous System Reset Banner */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        <button
          onClick={() => setShowBreathing(true)}
          className="w-full relative overflow-hidden rounded-2xl flex items-center justify-between p-6 md:p-8 transition-all hover:shadow-lg hover:scale-[1.01] active:scale-[0.99] group border"
          style={{ 
            background: "var(--bg-paper)",
            borderColor: "var(--border-light)" 
          }}
        >
          {/* Subtle animated background glow */}
          <div 
            className="absolute inset-0 opacity-20 group-hover:opacity-40 transition-opacity duration-700"
            style={{ 
              background: "linear-gradient(120deg, transparent, var(--accent-glow), transparent)",
              backgroundSize: "200% 100%",
              animation: "shimmer 3s infinite linear"
            }}
          />
          
          <div className="relative z-10 flex items-center gap-5">
            <div 
              className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow-sm"
              style={{ background: "var(--bg-primary)" }}
            >
              <Wind className="w-5 h-5" style={{ color: "var(--accent)" }} />
            </div>
            <div className="text-left">
              <h3 className="text-lg md:text-xl font-serif font-medium" style={{ color: "var(--text-primary)" }}>
                Reset Nervous System
              </h3>
              <p className="mt-1 text-xs md:text-sm tracking-wide" style={{ color: "var(--text-muted)" }}>
                Take a 1-minute guided journey to calm your mind
              </p>
            </div>
          </div>
          
          <div className="relative z-10 hidden md:flex items-center gap-2 text-xs font-medium uppercase tracking-widest" style={{ color: "var(--accent)" }}>
            Begin <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </button>
      </motion.section>

      {/* Daily Quote */}
      <motion.section
        className="relative rounded-2xl overflow-hidden"
        style={{
          background: "var(--bg-paper)",
          border: "1px solid var(--border-light)",
          boxShadow: "var(--shadow-md)",
        }}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15 }}
      >
        {/* Accent top line */}
        <div className="h-px" style={{ background: "var(--gradient-accent)" }} />

        <div className="px-6 py-6 md:px-8 md:py-8">
          <div className="flex items-start gap-4">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 mt-0.5"
              style={{ background: "var(--accent-glow)" }}
            >
              <Quote className="w-4 h-4" style={{ color: "var(--accent)" }} />
            </div>
            <div>
              <p
                className="text-lg md:text-xl font-serif italic leading-relaxed"
                style={{
                  color: "var(--text-primary)",
                  fontFamily: "var(--font-serif)",
                }}
              >
                &ldquo;{currentQuote.text}&rdquo;
              </p>
              <p
                className="mt-3 text-sm tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                — {currentQuote.author}
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Stats row */}
      <motion.section
        className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
      >
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              className="rounded-xl p-4 md:p-5 transition-all duration-300 hover:shadow-md"
              style={{
                background: "var(--bg-paper)",
                border: "1px solid var(--border-light)",
              }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.08 }}
              whileHover={{ y: -2 }}
            >
              <div className="flex items-center gap-2 mb-2">
                <Icon className="w-4 h-4" style={{ color: stat.color }} />
                <span
                  className="text-xs tracking-wider uppercase"
                  style={{ color: "var(--text-muted)", fontFamily: "var(--font-sans)" }}
                >
                  {stat.label}
                </span>
              </div>
              <p
                className="text-2xl font-serif font-medium"
                style={{
                  color: "var(--text-primary)",
                  fontFamily: "var(--font-serif)",
                }}
              >
                {stat.value}
              </p>
            </motion.div>
          );
        })}
      </motion.section>

      {/* Recent Entries */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.45 }}
      >
        <div className="flex items-center justify-between mb-5">
          <h2
            className="text-xl font-serif"
            style={{
              color: "var(--text-primary)",
              fontFamily: "var(--font-serif)",
            }}
          >
            Recent Pages
          </h2>
          <button
            onClick={() => router.push("/journal")}
            className="flex items-center gap-1 text-sm transition-opacity hover:opacity-70"
            style={{ color: "var(--accent)" }}
          >
            View All
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-3">
          {recentEntries.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm" style={{ color: "var(--text-muted)", fontFamily: "var(--font-serif)" }}>
                Your journal is waiting. Start writing your first page today.
              </p>
            </div>
          ) : (
            recentEntries.map((entry, i) => {
              const moodConfig = getMoodConfig(entry.moodValue);
              const Icon = moodConfig.icon;
              return (
                <motion.button
                  key={entry.id}
                  onClick={() => router.push(`/journal/${entry.id}`)}
                  className="w-full text-left rounded-xl p-5 transition-all duration-300 hover:shadow-md group"
                  style={{
                    background: "var(--bg-paper)",
                    border: "1px solid var(--border-light)",
                  }}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  whileHover={{ x: 4 }}
                >
                  <div className="flex items-start gap-4">
                    {/* Mood Icon */}
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                      style={{ background: "var(--bg-secondary)", border: "1px solid var(--border-light)" }}
                    >
                      <Icon className="w-5 h-5" style={{ color: entry.color }} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className="text-xs tracking-wider uppercase"
                          style={{ color: "var(--text-muted)" }}
                        >
                          {entry.date}
                        </span>
                        <span
                          className="px-2 py-0.5 rounded-full text-[10px] tracking-wider uppercase"
                          style={{
                            background: "var(--accent-glow)",
                            color: "var(--accent)",
                          }}
                        >
                          {entry.mood}
                        </span>
                      </div>
                      <p
                        className="text-sm leading-relaxed truncate"
                        style={{
                          color: "var(--text-secondary)",
                          fontFamily: "var(--font-body)",
                        }}
                      >
                        {entry.preview}
                      </p>
                    </div>

                    {/* Arrow */}
                    <ArrowRight
                      className="w-4 h-4 shrink-0 mt-3 opacity-0 group-hover:opacity-60 transition-all duration-300 group-hover:translate-x-1"
                      style={{ color: "var(--text-muted)" }}
                    />
                  </div>
                </motion.button>
              );
            })
          )}
        </div>
      </motion.section>

      {/* Emotional Weather (brief current state) */}
      <motion.section
        className="rounded-2xl overflow-hidden"
        style={{
          background: "var(--bg-paper)",
          border: "1px solid var(--border-light)",
          boxShadow: "var(--shadow-sm)",
        }}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6 }}
      >
        <div className="px-6 py-6 md:px-8">
          <h3
            className="text-lg font-serif mb-3"
            style={{
              color: "var(--text-primary)",
              fontFamily: "var(--font-serif)",
            }}
          >
            Your Emotional Weather
          </h3>
          <p
            className="text-sm leading-relaxed"
            style={{
              color: "var(--text-secondary)",
              fontFamily: "var(--font-body)",
            }}
          >
            Start writing to see your emotional weather and insights here over time.
          </p>
        </div>
      </motion.section>

      {/* Breathing Exercise Modal */}
      <BreathingExercise 
        isOpen={showBreathing} 
        onClose={() => setShowBreathing(false)} 
      />
    </div>
  );
}
