"use client";

import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import CharacterCount from "@tiptap/extension-character-count";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";
import Typography from "@tiptap/extension-typography";
import {
  ArrowLeft,
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Highlighter,
  List,
  ListOrdered,
  Quote,
  Heading2,
  Save,
  Clock,
  Loader2,
  Check,
  Image as ImageIcon,
} from "lucide-react";

import { MOODS_CONFIG } from "@/lib/moods";

export default function NewJournalEntryPage() {
  const router = useRouter();
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [showMoodPicker, setShowMoodPicker] = useState(true);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Placeholder.configure({
        placeholder: "What's on your mind today...",
      }),
      CharacterCount,
      Underline,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Highlight.configure({ multicolor: false }),
      Typography,
    ],
    editorProps: {
      attributes: {
        class: "tiptap",
      },
    },
    content: "",
  });

  // Auto-save every 30 seconds
  useEffect(() => {
    if (!editor) return;

    const interval = setInterval(() => {
      const content = editor.getHTML();
      if (content && content !== "<p></p>") {
        setSaveStatus("saving");
        // TODO: Save to Supabase
        setTimeout(() => {
          setSaveStatus("saved");
          setLastSaved(new Date());
          setTimeout(() => setSaveStatus("idle"), 2000);
        }, 500);
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [editor]);

  const handleSave = useCallback(async () => {
    if (!editor) return;
    setSaveStatus("saving");
    
    try {
      // 1. Get current user
      const { createClient } = await import('@/utils/supabase/client');
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      
      if (authError || !user) throw new Error("Not authenticated");

      const htmlContent = editor.getHTML();
      const rawText = editor.getText();
      const jsonContent = editor.getJSON();

      // 2. Save to Supabase (assuming an ID is returned)
      const { data: entryData, error: dbError } = await supabase
        .from('journal_entries')
        .insert({
          user_id: user.id,
          title: "Journal Entry", // Could extract from first line of text
          content: jsonContent,
          raw_text: rawText,
          mood: selectedMood,
          is_draft: false,
        })
        .select('id')
        .single();

      if (dbError) throw dbError;

      // 3. Trigger AI Analysis
      const { aiClient } = await import('@/lib/api-client');
      try {
        const insights = await aiClient.analyzeEntry({
          entry_id: entryData.id,
          user_id: user.id,
          text: rawText
        });
        
        console.log("AI Insights:", insights);
        
        // Save insights to Supabase
        await supabase.from("insights").insert({
          user_id: user.id,
          entry_id: entryData.id,
          type: "daily",
          summary: insights.summary,
          emotional_analysis: insights.emotions.join(", "),
          psychology_insight: insights.psychology_insight,
          patterns: insights.detected_patterns
        });

        // Save patterns to emotional_patterns table
        if (insights.detected_patterns && insights.detected_patterns.length > 0) {
          for (const pattern of insights.detected_patterns) {
            const { data: existingPattern } = await supabase
              .from("emotional_patterns")
              .select("*")
              .eq("user_id", user.id)
              .ilike("pattern_name", pattern.name)
              .maybeSingle();

            if (existingPattern) {
              await supabase.from("emotional_patterns")
                .update({ 
                  frequency: existingPattern.frequency + 1,
                  last_detected: new Date().toISOString()
                })
                .eq("id", existingPattern.id);
            } else {
              await supabase.from("emotional_patterns").insert({
                user_id: user.id,
                pattern_name: pattern.name,
                description: pattern.description || "Detected by AI",
                frequency: 1,
                first_detected: new Date().toISOString(),
                last_detected: new Date().toISOString()
              });
            }
          }
        }
      } catch (aiErr) {
        console.warn("AI Analysis skipped or failed.", aiErr);
        // Still consider it "saved" to DB even if AI failed
      }

      setSaveStatus("saved");
      setLastSaved(new Date());
      setTimeout(() => setSaveStatus("idle"), 2000);
    } catch (err: any) {
      console.error("Save failed:", err);
      alert(`Save failed: ${err.message || JSON.stringify(err)}`);
      setSaveStatus("idle");
    }
  }, [editor, selectedMood]);

  const wordCount = editor?.storage.characterCount?.words() ?? 0;
  const charCount = editor?.storage.characterCount?.characters() ?? 0;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  return (
    <div className="max-w-3xl mx-auto -mx-6 md:-mx-10">
      {/* Top bar */}
      <motion.div
        className="sticky top-0 z-30 flex items-center justify-between px-6 py-3 backdrop-blur-md"
        style={{
          background: "color-mix(in srgb, var(--bg-primary) 85%, transparent)",
          borderBottom: "1px solid var(--border-light)",
        }}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm transition-opacity hover:opacity-70"
          style={{ color: "var(--text-muted)" }}
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="flex items-center gap-3">
          {/* Save status */}
          <span
            className="text-xs flex items-center gap-1.5"
            style={{ color: "var(--text-muted)" }}
          >
            {saveStatus === "saving" && (
              <>
                <Loader2 className="w-3 h-3 animate-spin" />
                Saving...
              </>
            )}
            {saveStatus === "saved" && (
              <>
                <Check className="w-3 h-3" style={{ color: "var(--mood-peaceful)" }} />
                Saved
              </>
            )}
            {saveStatus === "idle" && lastSaved && (
              <>
                <Clock className="w-3 h-3" />
                {lastSaved.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </>
            )}
          </span>

          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 py-2 px-4 rounded-lg text-xs font-medium tracking-wider transition-all duration-300 hover:shadow-md active:scale-95"
            style={{
              background: "var(--gradient-accent)",
              color: "var(--text-on-accent)",
            }}
          >
            <Save className="w-3.5 h-3.5" />
            Save
          </button>
        </div>
      </motion.div>

      {/* Mood picker */}
      <AnimatePresence>
        {showMoodPicker && (
          <motion.div
            className="px-6 py-5 border-b"
            style={{ borderColor: "var(--border-light)" }}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <p
              className="text-sm mb-3"
              style={{ color: "var(--text-muted)", fontFamily: "var(--font-serif)" }}
            >
              How are you feeling right now?
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {MOODS_CONFIG.map((mood) => {
                const Icon = mood.icon;
                return (
                  <button
                    key={mood.value}
                    onClick={() => {
                      setSelectedMood(mood.value);
                      setTimeout(() => setShowMoodPicker(false), 300);
                    }}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl transition-all ${
                      selectedMood === mood.value
                        ? "shadow-md scale-105"
                        : "hover:scale-105 opacity-80 hover:opacity-100"
                    }`}
                    style={{
                      background:
                        selectedMood === mood.value ? "var(--bg-paper)" : "transparent",
                      border:
                        selectedMood === mood.value
                          ? `1px solid ${mood.color}`
                          : "1px solid var(--border-light)",
                    }}
                  >
                    <Icon 
                      className="w-6 h-6 mb-2" 
                      style={{ color: selectedMood === mood.value ? mood.color : "var(--text-muted)" }} 
                    />
                    <span
                      className="text-xs font-medium"
                      style={{
                        color:
                          selectedMood === mood.value
                            ? "var(--text-primary)"
                            : "var(--text-secondary)",
                      }}
                    >
                      {mood.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Selected mood indicator (when picker is closed) */}
      {!showMoodPicker && selectedMood && (() => {
        const moodConfig = MOODS_CONFIG.find(m => m.value === selectedMood) || MOODS_CONFIG[7];
        const Icon = moodConfig.icon;
        return (
          <motion.button
            onClick={() => setShowMoodPicker(true)}
            className="mx-6 mt-4 flex items-center gap-2 py-1.5 px-3 rounded-full text-xs transition-all hover:opacity-80"
            style={{
              background: "var(--bg-secondary)",
              border: `1px solid ${moodConfig.color}`,
              color: "var(--text-primary)",
            }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Icon className="w-4 h-4" style={{ color: moodConfig.color }} />
            {moodConfig.label}
          </motion.button>
        );
      })()}

      {/* Paper writing surface */}
      <motion.div
        className="relative mx-4 md:mx-6 my-6 rounded-xl overflow-hidden"
        style={{
          background: "var(--bg-paper)",
          boxShadow: "var(--shadow-lg)",
          border: "1px solid var(--border-light)",
          minHeight: "60vh",
        }}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        {/* Subtle ruled lines */}
        <div
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, transparent, transparent 31px, var(--border-light) 31px, var(--border-light) 32px)",
            backgroundPositionY: "3rem",
          }}
        />

        {/* Left margin line */}
        <div
          className="absolute left-12 md:left-16 top-0 bottom-0 w-px pointer-events-none opacity-15"
          style={{ background: "var(--accent-warm)" }}
        />

        {/* Fixed toolbar — appears above the paper */}
        {editor && (
          <div
            className="flex items-center gap-0.5 px-4 py-2 border-b overflow-x-auto"
            style={{
              borderColor: "var(--border-light)",
              background: "var(--bg-elevated)",
            }}
          >
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleBold().run()}
              active={editor.isActive("bold")}
            >
              <Bold className="w-3.5 h-3.5" />
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleItalic().run()}
              active={editor.isActive("italic")}
            >
              <Italic className="w-3.5 h-3.5" />
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleUnderline().run()}
              active={editor.isActive("underline")}
            >
              <UnderlineIcon className="w-3.5 h-3.5" />
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleStrike().run()}
              active={editor.isActive("strike")}
            >
              <Strikethrough className="w-3.5 h-3.5" />
            </ToolbarButton>
            <div className="w-px h-4 mx-1" style={{ background: "var(--border-light)" }} />
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleHighlight().run()}
              active={editor.isActive("highlight")}
            >
              <Highlighter className="w-3.5 h-3.5" />
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
              active={editor.isActive("heading", { level: 2 })}
            >
              <Heading2 className="w-3.5 h-3.5" />
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
              active={editor.isActive("blockquote")}
            >
              <Quote className="w-3.5 h-3.5" />
            </ToolbarButton>
            <div className="w-px h-4 mx-1" style={{ background: "var(--border-light)" }} />
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              active={editor.isActive("bulletList")}
            >
              <List className="w-3.5 h-3.5" />
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              active={editor.isActive("orderedList")}
            >
              <ListOrdered className="w-3.5 h-3.5" />
            </ToolbarButton>
          </div>
        )}

        {/* Editor */}
        <EditorContent editor={editor} />
      </motion.div>

      {/* Bottom stats bar */}
      <motion.div
        className="flex items-center justify-between px-6 py-3 text-xs"
        style={{ color: "var(--text-muted)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <div className="flex items-center gap-4">
          <span>{wordCount} words</span>
          <span>{charCount} chars</span>
          <span>~{readingTime} min read</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            className="p-1.5 rounded-lg transition-colors hover:opacity-70"
            style={{ color: "var(--text-muted)" }}
            title="Attach image"
          >
            <ImageIcon className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}

/* Toolbar button helper */
function ToolbarButton({
  onClick,
  active,
  children,
}: {
  onClick: () => void;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="p-1.5 rounded-md transition-all duration-150"
      style={{
        background: active ? "var(--accent-glow)" : "transparent",
        color: active ? "var(--accent)" : "var(--text-secondary)",
      }}
    >
      {children}
    </button>
  );
}
