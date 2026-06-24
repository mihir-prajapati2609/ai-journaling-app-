"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Plus,
  Target,
  TrendingUp,
  X,
  Check,
  BookOpen,
  Trash2,
} from "lucide-react";

// Data is now fetched from the database

export default function ManifestationsPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [manifestations, setManifestations] = useState<any[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    const fetchManifestations = async () => {
      const { createClient } = await import("@/utils/supabase/client");
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      
      const { data } = await supabase
        .from("manifestations")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
        
      if (data) {
        setManifestations(data.map(m => ({
          ...m,
          createdAt: new Date(m.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
        })));
      }
    };
    fetchManifestations();
  }, []);

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    setIsCreating(true);
    try {
      const { createClient } = await import("@/utils/supabase/client");
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      
      const { data, error } = await supabase.from("manifestations").insert({
        user_id: user.id,
        title: newTitle,
        description: newDesc,
        category: "General",
      }).select().single();

      if (error) throw error;
      
      let updatedData = { ...data };
      
      // AI Magic: Find past thoughts related to this manifestation
      try {
        const { aiClient } = await import("@/lib/api-client");
        const searchQuery = `${newTitle} ${newDesc}`.trim();
        const searchResults = await aiClient.semanticSearch({
          user_id: user.id,
          query: searchQuery,
          limit: 10
        });
        
        // Filter out irrelevant results. Lower distance = better match.
        const relevantEntries = searchResults.filter((r: any) => r.distance < 1.2);
        
        if (relevantEntries.length > 0) {
          const entryIds = relevantEntries.map((r: any) => r.entry_id);
          
          // Update the manifestation with connected entries in the database
          await supabase.from("manifestations")
            .update({ 
              related_entries: entryIds,
              mentions: entryIds.length 
            })
            .eq("id", data.id);
            
          updatedData.related_entries = entryIds;
          updatedData.mentions = entryIds.length;
        }
      } catch (aiErr) {
        console.warn("AI connection failed during manifestation creation", aiErr);
      }
      
      const newM = {
        ...updatedData,
        createdAt: new Date(updatedData.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
      };
      
      setManifestations([newM, ...manifestations]);
      setShowCreate(false);
      setNewTitle("");
      setNewDesc("");
    } catch (err: any) {
      console.error(err);
      alert(`Failed to create manifestation: ${err.message || JSON.stringify(err)}`);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const { createClient } = await import("@/utils/supabase/client");
      const supabase = createClient();
      const { error } = await supabase.from("manifestations").delete().eq("id", id);
      
      if (error) throw error;
      setManifestations(manifestations.filter(m => m.id !== id));
      setShowDeleteConfirm(null);
    } catch (err: any) {
      console.error(err);
      alert(`Failed to delete manifestation: ${err.message || JSON.stringify(err)}`);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        className="flex items-center justify-between"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <h1
            className="text-2xl md:text-3xl font-serif"
            style={{ color: "var(--text-primary)", fontFamily: "var(--font-serif)" }}
          >
            Manifestations
          </h1>
          <p className="mt-1 text-sm font-serif italic" style={{ color: "var(--text-muted)" }}>
            Your desires shape your reality
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 py-2.5 px-5 rounded-xl text-sm font-medium transition-all hover:shadow-md active:scale-95"
          style={{
            background: "var(--gradient-accent)",
            color: "var(--text-on-accent)",
          }}
        >
          <Plus className="w-4 h-4" />
          New Manifestation
        </button>
      </motion.div>

      {/* Create modal */}
      <AnimatePresence>
        {showCreate && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0"
              style={{ background: "var(--bg-overlay)" }}
              onClick={() => setShowCreate(false)}
            />
            <motion.div
              className="relative w-full max-w-md rounded-2xl overflow-hidden z-10"
              style={{
                background: "var(--bg-paper)",
                boxShadow: "var(--shadow-xl)",
                border: "1px solid var(--border-light)",
              }}
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
            >
              <div className="h-1" style={{ background: "var(--gradient-accent)" }} />
              <div className="p-6">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-lg font-serif" style={{ color: "var(--text-primary)", fontFamily: "var(--font-serif)" }}>
                    Plant a New Seed
                  </h3>
                  <button onClick={() => setShowCreate(false)} style={{ color: "var(--text-muted)" }}>
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs tracking-wider uppercase mb-1.5" style={{ color: "var(--text-muted)" }}>
                      Your Desire
                    </label>
                    <input
                      id="manifestation-title"
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="I want..."
                      className="w-full px-4 py-3 rounded-lg text-sm outline-none transition-all"
                      style={{
                        background: "var(--bg-secondary)",
                        border: "1px solid var(--border-light)",
                        color: "var(--text-primary)",
                      }}
                      onFocus={(e) => { e.target.style.borderColor = "var(--border-focus)"; }}
                      onBlur={(e) => { e.target.style.borderColor = "var(--border-light)"; }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs tracking-wider uppercase mb-1.5" style={{ color: "var(--text-muted)" }}>
                      Why It Matters
                    </label>
                    <textarea
                      id="manifestation-description"
                      value={newDesc}
                      onChange={(e) => setNewDesc(e.target.value)}
                      placeholder="Describe what this means to you..."
                      rows={3}
                      className="w-full px-4 py-3 rounded-lg text-sm outline-none transition-all resize-none"
                      style={{
                        background: "var(--bg-secondary)",
                        border: "1px solid var(--border-light)",
                        color: "var(--text-primary)",
                      }}
                      onFocus={(e) => { e.target.style.borderColor = "var(--border-focus)"; }}
                      onBlur={(e) => { e.target.style.borderColor = "var(--border-light)"; }}
                    />
                  </div>
                  <button
                    onClick={handleCreate}
                    disabled={isCreating || !newTitle.trim()}
                    className="w-full py-3 rounded-lg text-sm font-medium tracking-wider transition-all hover:shadow-md active:scale-[0.98] disabled:opacity-50 flex justify-center items-center gap-2"
                    style={{
                      background: "var(--gradient-accent)",
                      color: "var(--text-on-accent)",
                    }}
                  >
                    {isCreating ? "Manifesting..." : "Manifest"}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete confirmation modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0"
              style={{ background: "var(--bg-overlay)" }}
              onClick={() => setShowDeleteConfirm(null)}
            />
            <motion.div
              className="relative w-full max-w-sm rounded-2xl overflow-hidden z-10"
              style={{
                background: "var(--bg-paper)",
                boxShadow: "var(--shadow-xl)",
                border: "1px solid var(--border-light)",
              }}
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
            >
              <div className="p-6 text-center">
                <div className="mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-4" style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}>
                  <Trash2 className="w-6 h-6 text-red-400" />
                </div>
                <h3 className="text-lg font-serif mb-2" style={{ color: "var(--text-primary)" }}>
                  Delete Manifestation
                </h3>
                <p className="text-sm mb-6" style={{ color: "var(--text-muted)", fontFamily: "var(--font-body)" }}>
                  Are you sure you want to abandon this path? This action cannot be undone.
                </p>
                
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowDeleteConfirm(null)}
                    className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-all hover:bg-opacity-80"
                    style={{ background: "var(--bg-secondary)", color: "var(--text-secondary)" }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleDelete(showDeleteConfirm)}
                    disabled={deletingId === showDeleteConfirm}
                    className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-all hover:shadow-md active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
                    style={{ background: "var(--text-primary)", color: "var(--bg-primary)" }}
                  >
                    {deletingId === showDeleteConfirm ? (
                      <span className="animate-pulse">Deleting...</span>
                    ) : (
                      "Delete"
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Manifestation cards */}
      <div className="space-y-4">
        {manifestations.length === 0 ? (
          <div className="text-center py-10" style={{ color: "var(--text-muted)" }}>
            <p className="text-sm font-serif">No manifestations yet. Plant your first seed.</p>
          </div>
        ) : manifestations.map((m, i) => (
          <motion.div
            key={m.id}
            className="rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-lg"
            style={{
              background: "var(--bg-paper)",
              border: "1px solid var(--border-light)",
            }}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <div className="p-6">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4" style={{ color: "var(--accent)" }} />
                  <h3
                    className="text-base font-serif font-medium"
                    style={{ color: "var(--text-primary)", fontFamily: "var(--font-serif)" }}
                  >
                    {m.title}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px] tracking-wider uppercase"
                    style={{
                      background: "var(--accent-glow)",
                      color: "var(--accent)",
                    }}
                  >
                    {m.category || "General"}
                  </span>
                  <button
                    onClick={() => setShowDeleteConfirm(m.id)}
                    disabled={deletingId === m.id}
                    className="p-1.5 rounded-md transition-colors hover:bg-opacity-20 hover:text-red-500 disabled:opacity-50"
                    style={{ color: "var(--text-muted)", background: "var(--bg-secondary)" }}
                    title="Delete Manifestation"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {m.description && (
                <p
                  className="text-sm leading-relaxed mb-4"
                  style={{ color: "var(--text-secondary)", fontFamily: "var(--font-body)" }}
                >
                  {m.description}
                </p>
              )}

              {/* Progress bar */}
              <div className="mb-3">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    Journey Progress
                  </span>
                  <span className="text-[11px] font-medium" style={{ color: "var(--accent)" }}>
                    {m.progress || 0}%
                  </span>
                </div>
                <div
                  className="h-1.5 rounded-full overflow-hidden"
                  style={{ background: "var(--bg-secondary)" }}
                >
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: "var(--gradient-accent)" }}
                    initial={{ width: 0 }}
                    animate={{ width: `${m.progress || 0}%` }}
                    transition={{ delay: 0.3 + i * 0.1, duration: 1, ease: "easeOut" }}
                  />
                  <div className="flex justify-between items-end mt-4">
                    <div className="flex items-center gap-4 text-xs font-medium" style={{ color: "var(--text-muted)" }}>
                      <span className="flex items-center gap-1.5 bg-opacity-20 px-2 py-1 rounded-md" style={{ background: "var(--bg-secondary)" }}>
                        <TrendingUp className="w-3.5 h-3.5" style={{ color: "var(--accent)" }} />
                        {m.progress || 0}% Progress
                      </span>
                      <span className="flex items-center gap-1.5 bg-opacity-20 px-2 py-1 rounded-md" style={{ background: "var(--bg-secondary)" }}>
                        <BookOpen className="w-3.5 h-3.5" />
                        {m.related_entries || 0} Connected Thoughts
                      </span>
                    </div>
                    <span
                      className="px-2.5 py-1 rounded-full text-[10px] tracking-wider uppercase"
                      style={{ color: "var(--text-muted)" }}
                    >
                      Since {m.createdAt}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
