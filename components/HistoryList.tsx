"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ExternalLink, RotateCcw, Search, Trash2 } from "lucide-react";
import type { HistoryEntry } from "@/types";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  completed: "text-cyan border-cyan/25 bg-cyan/10",
  failed: "text-red-400 border-red-400/25 bg-red-400/10",
  queued: "text-amber-300 border-amber-300/25 bg-amber-300/10",
  downloading: "text-amber-300 border-amber-300/25 bg-amber-300/10",
  fetching: "text-white/50 border-border bg-white/5",
};

export function HistoryList({
  history,
  onRemove,
  onClear,
}: {
  history: HistoryEntry[];
  onRemove: (id: string) => void;
  onClear: () => void;
}) {
  const [query, setQuery] = useState("");

  const filtered = history.filter((h) => h.title.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="font-display font-bold text-lg">History</h2>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/30" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search…"
              className="input-base py-2 pl-9 text-xs w-40 sm:w-52"
            />
          </div>
          {history.length > 0 && (
            <button
              onClick={onClear}
              className="text-xs font-mono text-white/50 hover:text-red-400 border border-border rounded-lg px-3 py-2 hover:border-red-400/30 transition-colors"
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-white/30 text-center py-10">
          {history.length === 0 ? "Your downloads will show up here." : "No matches."}
        </p>
      ) : (
        <div className="flex flex-col gap-2.5">
          <AnimatePresence initial={false}>
            {filtered.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: 30 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-3.5 rounded-xl border border-border bg-panel backdrop-blur-md px-3.5 py-3 hover:border-border-strong hover:-translate-y-0.5 hover:shadow-card transition-all"
              >
                {item.thumbnail ? (
                  <img src={item.thumbnail} alt="" className="h-10 w-[70px] rounded-lg object-cover border border-border shrink-0" />
                ) : (
                  <div className="h-10 w-[70px] rounded-lg bg-panel-solid border border-border shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[11px] font-mono text-white/40">{item.format}</span>
                    <span className={cn("text-[10px] font-mono uppercase tracking-wide px-2 py-0.5 rounded-full border", STATUS_STYLES[item.status] || STATUS_STYLES.fetching)}>
                      {item.status}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {item.downloadUrl && (
                    <a
                      href={item.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="grid place-items-center h-8 w-8 rounded-lg border border-border bg-white/5 hover:border-accent hover:bg-accent/15 transition-colors"
                      aria-label="Open download"
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-white/70" />
                    </a>
                  )}
                  <button
                    onClick={() => onRemove(item.id)}
                    className="grid place-items-center h-8 w-8 rounded-lg border border-border bg-white/5 hover:border-red-400/40 hover:bg-red-400/10 transition-colors"
                    aria-label="Remove from history"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-white/70" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}
