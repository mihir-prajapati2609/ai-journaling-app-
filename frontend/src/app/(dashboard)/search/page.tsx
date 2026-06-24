"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search as SearchIcon, Loader2 } from "lucide-react";
import { aiClient, getCurrentUser } from "@/lib/api-client";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (searchQuery: string = query) => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    setHasSearched(true);
    try {
      const user = await getCurrentUser();
      const searchResults = await aiClient.semanticSearch({
        user_id: user.id,
        query: searchQuery,
      });
      setResults(searchResults);
    } catch (err) {
      console.error("Search failed:", err);
      // Fallback for UI testing if backend/supabase is down
      setResults([{
        entry_id: "mock",
        text_snippet: "This is a placeholder result because the backend could not be reached. Ensure Supabase keys are set and FastAPI is running.",
        distance: 0.1,
        metadata: { date: new Date().toLocaleDateString() }
      }]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSuggestionClick = (sug: string) => {
    setQuery(sug);
    handleSearch(sug);
  };

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1
          className="text-2xl md:text-3xl font-serif"
          style={{ color: "var(--text-primary)", fontFamily: "var(--font-serif)" }}
        >
          Search Your Mind
        </h1>
        <p className="mt-1 text-sm font-serif italic" style={{ color: "var(--text-muted)" }}>
          Ask questions about your own journey
        </p>
      </motion.div>

      {/* Search box */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="relative flex items-center">
          <SearchIcon className="absolute left-4 w-5 h-5" style={{ color: "var(--text-muted)" }} />
          <input
            id="semantic-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder="Show entries where I felt confident..."
            className="w-full pl-12 pr-12 py-4 rounded-2xl text-base outline-none transition-all"
            style={{
              background: "var(--bg-paper)",
              border: "1.5px solid var(--border-light)",
              color: "var(--text-primary)",
              fontFamily: "var(--font-body)",
              boxShadow: "var(--shadow-sm)",
            }}
            onFocus={(e) => {
              e.target.style.borderColor = "var(--border-focus)";
              e.target.style.boxShadow = "0 0 0 4px var(--accent-glow)";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "var(--border-light)";
              e.target.style.boxShadow = "var(--shadow-sm)";
            }}
          />
          {isSearching && (
            <Loader2 className="absolute right-4 w-5 h-5 animate-spin" style={{ color: "var(--accent)" }} />
          )}
        </div>

        {/* Suggestions */}
        <div className="flex flex-wrap gap-2 mt-4">
          {[
            "When did I first mention my startup?",
            "Entries about relationships",
            "Times I felt most confident",
            "Find entries about money",
          ].map((sug) => (
            <button
              key={sug}
              onClick={() => handleSuggestionClick(sug)}
              className="py-1.5 px-3 rounded-full text-xs transition-all hover:opacity-80"
              style={{
                background: "var(--bg-paper)",
                border: "1px solid var(--border-light)",
                color: "var(--text-secondary)",
              }}
            >
              {sug}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Results area */}
      {!hasSearched && (
        <motion.div
          className="text-center py-16"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <SearchIcon className="w-12 h-12 mx-auto mb-4" style={{ color: "var(--border)", opacity: 0.5 }} />
          <p className="text-sm font-serif italic" style={{ color: "var(--text-muted)" }}>
            Search through your journal using natural language.
            <br />
            Powered by semantic understanding.
          </p>
        </motion.div>
      )}

      {hasSearched && !isSearching && results.length === 0 && (
        <div className="text-center py-10" style={{ color: "var(--text-muted)" }}>
          No entries found matching your thoughts.
        </div>
      )}

      {hasSearched && results.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-medium" style={{ color: "var(--text-muted)" }}>
            {results.length} memories retrieved
          </h3>
          {results.map((result, i) => (
            <motion.div
              key={result.entry_id + i}
              className="p-5 rounded-xl transition-all hover:shadow-md cursor-pointer"
              style={{
                background: "var(--bg-paper)",
                border: "1px solid var(--border-light)",
              }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  {result.metadata?.date || "Archived Entry"}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full" style={{ background: "var(--accent-glow)", color: "var(--accent)" }}>
                  Match
                </span>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-primary)" }}>
                &ldquo;{result.text_snippet}&rdquo;
              </p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
