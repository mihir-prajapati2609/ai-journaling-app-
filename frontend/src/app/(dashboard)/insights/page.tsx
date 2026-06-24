"use client";

import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  AreaChart,
  Area,
} from "recharts";
import {
  Brain,
  Heart,
  TrendingUp,
  Sparkles,
  Users,
  Smile,
  Target,
} from "lucide-react";

import { useState, useEffect } from "react";

/* Custom tooltip for recharts */
function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload) return null;
  return (
    <div
      className="px-3 py-2 rounded-lg text-xs"
      style={{
        background: "var(--bg-paper)",
        border: "1px solid var(--border)",
        boxShadow: "var(--shadow-md)",
        color: "var(--text-primary)",
      }}
    >
      <p className="font-medium">{label}</p>
      <p style={{ color: "var(--accent)" }}>{payload[0]?.value}</p>
    </div>
  );
}

export default function BrainInsightsPage() {
  const [emotionData, setEmotionData] = useState<any[]>([]);
  const [radarData, setRadarData] = useState<any[]>([]);
  const [satisfactionTrend, setSatisfactionTrend] = useState<any[]>([]);
  const [thoughtCategories, setThoughtCategories] = useState<any[]>([]);
  const [patterns, setPatterns] = useState<any[]>([]);

  useEffect(() => {
    const fetchInsights = async () => {
      try {
        const { createClient } = await import("@/utils/supabase/client");
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data } = await supabase.from("journal_entries").select("mood, created_at").eq("user_id", user.id);
        if (!data) return;
        
        // Compute EMOTION_DATA
        const moodCounts: Record<string, number> = {};
        data.forEach((entry: any) => {
          const mood = entry.mood || 'reflective';
          moodCounts[mood] = (moodCounts[mood] || 0) + 1;
        });

        const colors = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)", "var(--chart-6)"];
        
        const mappedEmotions = Object.entries(moodCounts).map(([mood, count], i) => ({
          emotion: mood.charAt(0).toUpperCase() + mood.slice(1),
          frequency: count,
          fill: colors[i % colors.length]
        })).sort((a, b) => b.frequency - a.frequency);

        setEmotionData(mappedEmotions);
        
        // Set basic empty placeholders for AI calculated stats
        // 1. Fetch patterns
        const { data: dbPatterns } = await supabase
          .from("emotional_patterns")
          .select("*")
          .eq("user_id", user.id)
          .order("frequency", { ascending: false });

        if (dbPatterns && dbPatterns.length > 0) {
          // Set patterns list
          setPatterns(dbPatterns.map(p => ({
            name: p.pattern_name,
            description: p.description,
            type: p.frequency > 2 ? "neutral" : "positive", // simplification
            occurrence: `${p.frequency} times`
          })));

          // Set radar data (top 5 patterns)
          const topPatterns = dbPatterns.slice(0, 5);
          setRadarData(topPatterns.map(p => ({
            subject: p.pattern_name.substring(0, 15),
            value: Math.min(100, p.frequency * 20 + 40) // scale to 100
          })));

          // Set thought categories
          const icons = [Brain, Heart, Target, Users, Smile];
          setThoughtCategories(topPatterns.map((p, i) => ({
            label: p.pattern_name,
            count: p.frequency,
            percentage: Math.round((p.frequency / dbPatterns.reduce((a: any, b: any) => a + b.frequency, 0)) * 100) + "%",
            icon: icons[i % icons.length],
            color: colors[i % colors.length]
          })));
        } else {
          setRadarData([]);
          setThoughtCategories([]);
          setPatterns([]);
        }

        // 2. Compute satisfaction trend
        // Sort entries by date ascending
        const sortedEntries = [...data].sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        
        const moodScores: Record<string, number> = {
          peaceful: 8, excited: 9, happy: 8, reflective: 6, tired: 4, anxious: 3, sad: 2
        };

        const trend: any[] = [];
        let currentWeek = "";
        let weekTotal = 0;
        let weekCount = 0;

        sortedEntries.forEach((entry: any, i) => {
          const date = new Date(entry.created_at);
          // Get week number
          const weekStart = new Date(date);
          weekStart.setDate(date.getDate() - date.getDay());
          const weekLabel = weekStart.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

          const score = moodScores[entry.mood] || 5;

          if (weekLabel !== currentWeek) {
            if (currentWeek !== "") {
              trend.push({ week: currentWeek, score: Math.round((weekTotal / weekCount) * 10) / 10 });
            }
            currentWeek = weekLabel;
            weekTotal = score;
            weekCount = 1;
          } else {
            weekTotal += score;
            weekCount++;
          }

          // Push the last week
          if (i === sortedEntries.length - 1) {
            trend.push({ week: currentWeek, score: Math.round((weekTotal / weekCount) * 10) / 10 });
          }
        });

        // Ensure we have at least a few points for a nice chart
        if (trend.length === 1) {
          trend.unshift({ week: "Start", score: 5 });
        }
        
        setSatisfactionTrend(trend);
      } catch (err) {
        console.error("Failed to fetch insights", err);
      }
    };
    fetchInsights();
  }, []);

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1
          className="text-2xl md:text-3xl font-serif"
          style={{ color: "var(--text-primary)", fontFamily: "var(--font-serif)" }}
        >
          Brain Insights
        </h1>
        <p className="mt-1 text-sm font-serif italic" style={{ color: "var(--text-muted)" }}>
          Discover patterns within your thoughts
        </p>
      </motion.div>

      {/* Two-column grid on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Emotion Frequency */}
        <motion.div
          className="rounded-2xl overflow-hidden"
          style={{
            background: "var(--bg-paper)",
            border: "1px solid var(--border-light)",
            boxShadow: "var(--shadow-sm)",
          }}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="px-6 pt-6 pb-2">
            <h3
              className="text-lg font-serif"
              style={{ color: "var(--text-primary)", fontFamily: "var(--font-serif)" }}
            >
              Emotion Frequency
            </h3>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
              How often each emotion appears in your entries
            </p>
          </div>
          <div className="px-2 pb-4" style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={emotionData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                <XAxis
                  dataKey="emotion"
                  tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis hide />
                <Tooltip content={<CustomTooltip />} />
                <Bar
                  dataKey="frequency"
                  radius={[6, 6, 0, 0]}
                  fill="var(--accent)"
                  opacity={0.85}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Growth Radar */}
        <motion.div
          className="rounded-2xl overflow-hidden"
          style={{
            background: "var(--bg-paper)",
            border: "1px solid var(--border-light)",
            boxShadow: "var(--shadow-sm)",
          }}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="px-6 pt-6 pb-2">
            <h3
              className="text-lg font-serif"
              style={{ color: "var(--text-primary)", fontFamily: "var(--font-serif)" }}
            >
              Your Growth Profile
            </h3>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
              A map of your emotional and intellectual growth
            </p>
          </div>
          <div className="pb-4" style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
                <PolarGrid stroke="var(--border-light)" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fontSize: 10, fill: "var(--text-muted)" }}
                />
                <Radar
                  dataKey="value"
                  stroke="var(--accent)"
                  fill="var(--accent)"
                  fillOpacity={0.15}
                  strokeWidth={2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Life Satisfaction Trend — full width */}
      <motion.div
        className="rounded-2xl overflow-hidden"
        style={{
          background: "var(--bg-paper)",
          border: "1px solid var(--border-light)",
          boxShadow: "var(--shadow-sm)",
        }}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div className="px-6 pt-6 pb-2 flex items-center justify-between">
          <div>
            <h3
              className="text-lg font-serif"
              style={{ color: "var(--text-primary)", fontFamily: "var(--font-serif)" }}
            >
              Life Satisfaction Trend
            </h3>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
              Your overall wellbeing trajectory over time
            </p>
          </div>
          {satisfactionTrend.length > 0 && (
            <div className="flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4" style={{ color: "var(--mood-peaceful)" }} />
              <span className="text-sm font-medium" style={{ color: "var(--mood-peaceful)" }}>
                -
              </span>
            </div>
          )}
        </div>
        <div className="px-2 pb-4" style={{ height: 220 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={satisfactionTrend} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="satisfactionGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="var(--accent)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="week"
                tick={{ fontSize: 10, fill: "var(--text-muted)" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis hide domain={[0, 10]} />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="score"
                stroke="var(--accent)"
                strokeWidth={2}
                fill="url(#satisfactionGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Thought Categories */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <h3
          className="text-lg font-serif mb-4"
          style={{ color: "var(--text-primary)", fontFamily: "var(--font-serif)" }}
        >
          What Occupies Your Mind
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {thoughtCategories.length === 0 ? (
            <p className="text-sm col-span-3 text-center py-4" style={{ color: "var(--text-muted)" }}>
              Not enough data yet.
            </p>
          ) : thoughtCategories.map((cat, i) => {
            const Icon = cat.icon;
            return (
              <motion.div
                key={cat.label}
                className="rounded-xl p-4 transition-all duration-300 hover:shadow-md cursor-pointer"
                style={{
                  background: "var(--bg-paper)",
                  border: "1px solid var(--border-light)",
                }}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 + i * 0.06 }}
                whileHover={{ y: -2 }}
              >
                <Icon className="w-5 h-5 mb-2" style={{ color: cat.color }} />
                <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                  {cat.label}
                </p>
                <p className="text-2xl font-serif mt-1" style={{ color: cat.color, fontFamily: "var(--font-serif)" }}>
                  {cat.count}
                </p>
                <p className="text-[10px] mt-0.5" style={{ color: "var(--text-muted)" }}>
                  mentions
                </p>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Behavioral Patterns */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <h3
          className="text-lg font-serif mb-4"
          style={{ color: "var(--text-primary)", fontFamily: "var(--font-serif)" }}
        >
          Recurring Patterns
        </h3>
        <div className="space-y-3">
          {patterns.length === 0 ? (
            <p className="text-sm text-center py-4" style={{ color: "var(--text-muted)" }}>
              Keep journaling to allow the AI to detect behavior patterns.
            </p>
          ) : patterns.map((pattern, i) => (
            <motion.div
              key={pattern.title}
              className="rounded-xl p-5 transition-all duration-300 hover:shadow-md"
              style={{
                background: "var(--bg-paper)",
                border: "1px solid var(--border-light)",
              }}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + i * 0.1 }}
            >
              <div className="flex items-start justify-between mb-2">
                <h4
                  className="text-sm font-medium"
                  style={{ color: "var(--text-primary)" }}
                >
                  {pattern.title}
                </h4>
                <span
                  className="text-[10px] px-2 py-0.5 rounded-full"
                  style={{
                    background:
                      pattern.trend === "increasing"
                        ? "rgba(95, 138, 94, 0.15)"
                        : pattern.trend === "decreasing"
                          ? "rgba(160, 82, 45, 0.15)"
                          : "var(--accent-glow)",
                    color:
                      pattern.trend === "increasing"
                        ? "var(--mood-peaceful)"
                        : pattern.trend === "decreasing"
                          ? "var(--accent-warm)"
                          : "var(--accent)",
                  }}
                >
                  {pattern.trend} ↗
                </span>
              </div>
              <p
                className="text-sm leading-relaxed"
                style={{ color: "var(--text-secondary)", fontFamily: "var(--font-body)" }}
              >
                {pattern.description}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
