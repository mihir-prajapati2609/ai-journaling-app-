"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Sparkles, Target, Brain, Calendar, Clock } from "lucide-react";
import { getMoodConfig } from "@/lib/moods";
import { createClient } from "@/utils/supabase/client";

export default function JournalEntryViewPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const unwrappedParams = use(params);
  const { id } = unwrappedParams;

  const [entry, setEntry] = useState<any>(null);
  const [insights, setInsights] = useState<any>(null);
  const [manifestations, setManifestations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEntryData = async () => {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return router.push("/login");

        // 1. Fetch Journal Entry
        const { data: entryData, error: entryError } = await supabase
          .from("journal_entries")
          .select("*")
          .eq("id", id)
          .eq("user_id", user.id)
          .single();

        if (entryError || !entryData) throw entryError || new Error("Entry not found");
        setEntry(entryData);

        // 2. Fetch AI Insights (if any exist for this entry)
        const { data: insightsData } = await supabase
          .from("insights")
          .select("*")
          .eq("entry_id", id)
          .single();
        
        if (insightsData) {
          setInsights(insightsData);
        }

        // 3. Fetch all manifestations to see if any are connected
        const { data: manifestationsData } = await supabase
          .from("manifestations")
          .select("*")
          .eq("user_id", user.id);

        if (manifestationsData) {
          // Find manifestations where related_entries contains this entry ID
          const related = manifestationsData.filter(m => {
            if (!m.related_entries || !Array.isArray(m.related_entries)) return false;
            return m.related_entries.includes(id);
          });
          setManifestations(related);
        }

      } catch (err) {
        console.error("Failed to load entry:", err);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchEntryData();
    }
  }, [id, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-t-transparent border-[var(--accent)] rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!entry) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-serif mb-2" style={{ color: "var(--text-primary)" }}>Entry Not Found</h2>
        <p style={{ color: "var(--text-muted)" }}>This journal entry could not be found or you don't have access.</p>
        <button onClick={() => router.push("/journal")} className="mt-4 px-4 py-2 rounded-lg" style={{ background: "var(--bg-paper)", border: "1px solid var(--border-light)" }}>Go Back</button>
      </div>
    );
  }

  const moodConfig = getMoodConfig(entry.mood);
  const MoodIcon = moodConfig.icon;
  const dateObj = new Date(entry.created_at);

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-10">
      {/* Top Navigation */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <button
          onClick={() => router.push("/journal")}
          className="flex items-center gap-2 text-sm transition-opacity hover:opacity-70"
          style={{ color: "var(--text-secondary)" }}
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Journal History
        </button>
      </motion.div>

      {/* Header */}
      <motion.div 
        className="space-y-4"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="flex flex-wrap items-center gap-3">
          <div 
            className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border"
            style={{ 
              borderColor: moodConfig.color, 
              color: moodConfig.color,
              background: "var(--bg-secondary)"
            }}
          >
            <MoodIcon className="w-3.5 h-3.5" />
            {moodConfig.label}
          </div>
          <div className="flex items-center gap-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
            <Calendar className="w-3.5 h-3.5" />
            {dateObj.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </div>
          <div className="flex items-center gap-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
            <Clock className="w-3.5 h-3.5" />
            {dateObj.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
          </div>
        </div>
        
        <h1 className="text-3xl md:text-4xl font-serif font-medium leading-tight" style={{ color: "var(--text-primary)" }}>
          {entry.title || "Untitled Entry"}
        </h1>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content Area */}
        <motion.div 
          className="lg:col-span-2 space-y-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {/* Journal Content Rendered via TipTap HTML or raw text fallback */}
          <div 
            className="rounded-2xl p-6 md:p-8 prose prose-sm md:prose-base max-w-none prose-headings:font-serif"
            style={{
              background: "var(--bg-paper)",
              border: "1px solid var(--border-light)",
              boxShadow: "var(--shadow-sm)",
              color: "var(--text-secondary)",
              minHeight: "40vh"
            }}
          >
            {entry.content && entry.content.html ? (
              <div dangerouslySetInnerHTML={{ __html: entry.content.html }} />
            ) : (
              <div className="whitespace-pre-wrap leading-relaxed">{entry.raw_text}</div>
            )}
          </div>
        </motion.div>

        {/* Sidebar / Insights Area */}
        <motion.div 
          className="space-y-6"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          {/* AI Insights Card */}
          <div 
            className="rounded-2xl p-6 overflow-hidden relative"
            style={{
              background: "var(--bg-paper)",
              border: "1px solid var(--accent)",
              boxShadow: "0 4px 20px -5px var(--accent-glow)"
            }}
          >
            <div className="absolute top-0 right-0 w-32 h-32 opacity-10 rounded-full blur-2xl" style={{ background: "var(--accent)", transform: "translate(30%, -30%)" }}></div>
            
            <div className="flex items-center gap-2 mb-4">
              <Brain className="w-5 h-5" style={{ color: "var(--accent)" }} />
              <h3 className="font-serif text-lg" style={{ color: "var(--text-primary)" }}>Brain Insights</h3>
            </div>
            
            {insights ? (
              <div className="space-y-4">
                {insights.emotional_analysis && (
                  <div>
                    <h4 className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>Emotional Undercurrent</h4>
                    <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{insights.emotional_analysis}</p>
                  </div>
                )}
                {insights.summary && (
                  <div>
                    <h4 className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>Core Thought</h4>
                    <p className="text-sm leading-relaxed italic" style={{ color: "var(--text-secondary)" }}>"{insights.summary}"</p>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <p className="text-sm leading-relaxed mb-4" style={{ color: "var(--text-secondary)" }}>
                  Your personal AI hasn't analyzed this entry yet. The engine usually processes new entries in the background to discover patterns.
                </p>
                <div className="px-3 py-2 rounded-lg text-xs flex items-center gap-2" style={{ background: "var(--bg-secondary)", border: "1px solid var(--border-light)", color: "var(--text-muted)" }}>
                  <Sparkles className="w-3.5 h-3.5" />
                  Analysis pending...
                </div>
              </div>
            )}
          </div>

          {/* Connected Manifestations */}
          {manifestations.length > 0 && (
            <div 
              className="rounded-2xl p-6"
              style={{
                background: "var(--bg-paper)",
                border: "1px solid var(--border-light)"
              }}
            >
              <div className="flex items-center gap-2 mb-4">
                <Target className="w-5 h-5" style={{ color: "var(--chart-2)" }} />
                <h3 className="font-serif text-lg" style={{ color: "var(--text-primary)" }}>Connected Manifestations</h3>
              </div>
              <div className="space-y-3">
                {manifestations.map(m => (
                  <div 
                    key={m.id}
                    className="p-3 rounded-xl border flex items-start gap-3 transition-colors cursor-pointer"
                    onClick={() => router.push("/manifestations")}
                    style={{ borderColor: "var(--border-light)", background: "var(--bg-secondary)" }}
                  >
                    <div className="mt-0.5">
                      <Sparkles className="w-4 h-4" style={{ color: "var(--chart-2)" }} />
                    </div>
                    <div>
                      <h4 className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{m.title}</h4>
                      <p className="text-xs mt-0.5 line-clamp-2" style={{ color: "var(--text-muted)" }}>{m.category}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
