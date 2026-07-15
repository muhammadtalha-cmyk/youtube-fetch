"use client";
import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { AuroraBackground } from "@/components/AuroraBackground";
import { Navbar } from "@/components/Navbar";
import { DownloaderCard } from "@/components/DownloaderCard";
import { HistoryList } from "@/components/HistoryList";
import { SettingsPanel } from "@/components/SettingsPanel";
import { Toaster } from "@/components/Toaster";
import { useHistory } from "@/hooks/useHistory";
import { useSettings } from "@/hooks/useSettings";
import { useToast } from "@/hooks/useToast";
import type { HistoryEntry } from "@/types";

export default function Home() {
  const { history, addEntry, updateEntry, removeEntry, clear } = useHistory();
  const { settings } = useSettings();
  const { toasts, dismiss } = useToast();

  const handleNewEntry = useCallback(
    (entry: HistoryEntry) => {
      addEntry(entry);
      return entry.id;
    },
    [addEntry]
  );

  return (
    <>
      <AuroraBackground />
      <div className="sticky top-0 z-50 h-[3px] w-full bg-white/5 overflow-hidden">
        <div className="h-full w-1/2 bg-[linear-gradient(90deg,transparent,#6d8cff,#3fe0d0,transparent)] animate-[shimmer_2.4s_linear_infinite]" />
      </div>
      <Navbar />

      <main className="relative z-10 max-w-4xl mx-auto px-5 pt-14 pb-28">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-10"
        >
          <p className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-cyan mb-5">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan shadow-[0_0_8px_#3fe0d0]" />
            YouTube · Video Download API
          </p>
          <h1 className="font-display font-bold leading-[1.05] text-4xl sm:text-5xl md:text-[3.4rem] tracking-tight">
            <span className="text-gradient">Download Any YouTube Video</span>
            <br />
            <span className="bg-[linear-gradient(135deg,#6d8cff,#9b6bff_50%,#3fe0d0)] bg-clip-text text-transparent">
              Fast. Simple. One Click.
            </span>
          </h1>
          <p className="mt-5 text-white/50 text-base sm:text-lg max-w-xl mx-auto">
            Paste a YouTube link and download in HD, MP4, MP3, subtitles, or clips — no other platforms, no bloat, just the file you asked for.
          </p>
        </motion.div>

        <DownloaderCard onNewEntry={handleNewEntry} onUpdateEntry={updateEntry} defaultEngineV2={settings.defaultEngineV2} />

        <SettingsPanel />
        <HistoryList history={history} onRemove={removeEntry} onClear={clear} />

        <footer className="mt-16 pt-6 border-t border-white/5 text-center text-xs text-white/25">
          Unofficial client for the Video Download API. Not affiliated with YouTube or Google.
        </footer>
      </main>

      <Toaster toasts={toasts} dismiss={dismiss} />
    </>
  );
}
