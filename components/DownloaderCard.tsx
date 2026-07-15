"use client";
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Clipboard, Link2, Scissors, Sparkles } from "lucide-react";
import { Select } from "./ui/Select";
import { Combobox } from "./ui/Combobox";
import { Button } from "./ui/Button";
import { ProgressResultCard } from "./ProgressResultCard";
import { useDownload } from "@/hooks/useDownload";
import { useSubtitles } from "@/hooks/useSubtitles";
import { useToast } from "@/hooks/useToast";
import { COMMON_LANGUAGES } from "@/lib/languages";
import {
  FORMAT_KIND_OPTIONS,
  defaultQualityFor,
  qualityOptionsFor,
  type FormatKind,
} from "@/lib/formatOptions";
import { cn } from "@/lib/utils";
import type { DownloadStatus, HistoryEntry } from "@/types";

const YT_RE = /^(https?:\/\/)?(www\.|m\.|music\.)?(youtube\.com|youtu\.be)\//i;

export function DownloaderCard({
  onNewEntry,
  onUpdateEntry,
  defaultEngineV2,
}: {
  onNewEntry: (entry: HistoryEntry) => string;
  onUpdateEntry: (id: string, patch: Partial<HistoryEntry>) => void;
  defaultEngineV2: boolean;
}) {
  const [url, setUrl] = useState("");
  const [kind, setKind] = useState<FormatKind>("video");
  const [quality, setQuality] = useState(defaultQualityFor("video"));
  const [language, setLanguage] = useState("");
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [clipEnabled, setClipEnabled] = useState(false);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [extendedDuration, setExtendedDuration] = useState(false);
  const [maxDuration, setMaxDuration] = useState("240");
  const [noMerge, setNoMerge] = useState(false);
  const [engine, setEngine] = useState<"legacy" | "v2">(defaultEngineV2 ? "v2" : "legacy");
  const [clipError, setClipError] = useState<string | null>(null);
  const [activeEntryId, setActiveEntryId] = useState<string | null>(null);

  const { state: downloadState, start, reset: resetDownload } = useDownload();
  const { state: subtitleState, request: requestSubtitles, reset: resetSubtitles } = useSubtitles();
  const { toast } = useToast();

  // Subtitles run through a completely different hook/endpoint than
  // video/mp3 downloads (see handleDownload below). ProgressResultCard and
  // the Button below only know about the useDownload() state shape, so we
  // map subtitleState onto that same shape when kind === "subtitles".
  const SUBTITLE_STATUS_MAP: Record<string, DownloadStatus> = {
    idle: "idle",
    requesting: "fetching",
    processing: "downloading",
    completed: "completed",
    failed: "failed",
  };

  const state = useMemo(() => {
    if (kind !== "subtitles") return downloadState;
    return {
      status: SUBTITLE_STATUS_MAP[subtitleState.status] ?? "idle",
      percent: null,
      eta: null,
      speed: null,
      metadata: null,
      downloadUrl: subtitleState.downloadUrl,
      error: subtitleState.error,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, downloadState, subtitleState]);

  const reset = () => {
    resetDownload();
    resetSubtitles();
  };

  useEffect(() => setQuality(defaultQualityFor(kind)), [kind]);

  const isRecognized = url.trim() !== "" && YT_RE.test(url.trim());
  const qualityOptions = useMemo(() => qualityOptionsFor(kind), [kind]);

  async function handlePaste() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setUrl(text.trim());
    } catch {
      toast("Couldn't read the clipboard — paste manually instead.", "warn");
    }
  }

  function validateClip(): boolean {
    if (!clipEnabled) {
      setClipError(null);
      return true;
    }
    if (!startTime.trim() || !endTime.trim()) {
      setClipError("Start and end time are required when clip mode is on.");
      return false;
    }
    setClipError(null);
    return true;
  }

  async function handleDownload() {
    if (!url.trim()) {
      toast("Paste a YouTube URL first.", "warn");
      return;
    }
    if (!validateClip()) return;

    reset();

    const format = kind === "video" ? quality : kind === "mp3" ? "mp3" : quality;
    const entryId = onNewEntry({
      id: `h${Date.now()}`,
      title: "Fetching video info…",
      format: kind === "video" ? `${quality}p` : kind === "mp3" ? `MP3 ${quality}kbps` : `Subtitles (${quality})`,
      status: "fetching",
      createdAt: Date.now(),
    });
    setActiveEntryId(entryId);

    if (kind === "subtitles") {
      // Subtitles have their own dedicated job type + endpoint
      // (/api/subtitles -> /ajax/subtitles), not the video/audio download
      // pipeline. This also carries the chosen caption `language` through,
      // which the old code silently dropped.
      await requestSubtitles(url.trim(), language, quality);
      // The unified `state` above tracks subtitleState while
      // kind === "subtitles", so the effect below picks up completion/
      // failure and syncs the history entry automatically.
      return;
    }

    const result = await start({
      url: url.trim(),
      format,
      engine,
      audioQuality: kind === "mp3" ? quality : undefined,
      allowExtendedDuration: extendedDuration,
      maxDuration: extendedDuration ? maxDuration : undefined,
      noMerge: kind === "video" ? noMerge : false,
      audioLanguage: language || undefined,
      clipEnabled,
      startTime: clipEnabled ? startTime : undefined,
      endTime: clipEnabled ? endTime : undefined,
    });

    if (result) {
      onUpdateEntry(entryId, {
        title: result.metadata?.title || "YouTube video",
        thumbnail: result.metadata?.thumbnail,
        status: result.download_url ? "completed" : "downloading",
        downloadUrl: result.download_url || undefined,
      });
    } else {
      onUpdateEntry(entryId, { status: "failed" });
    }
  }

  // Sync final poll result into history
  useEffect(() => {
    if (!activeEntryId) return;
    if (state.status === "completed" || state.status === "failed") {
      const patch: Partial<HistoryEntry> = {
        status: state.status,
        downloadUrl: state.downloadUrl || undefined,
      };
      // Only overwrite title/thumbnail when we actually got new metadata
      // (subtitle jobs never carry metadata, and failed jobs may not
      // either) — omit the keys entirely rather than sending `undefined`,
      // so the entry's existing valid title is never clobbered.
      if (state.metadata?.title) patch.title = state.metadata.title;
      if (state.metadata?.thumbnail) patch.thumbnail = state.metadata.thumbnail;
      onUpdateEntry(activeEntryId, patch);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.status, state.downloadUrl]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
      className="relative rounded-[28px] border border-border bg-[linear-gradient(180deg,rgba(255,255,255,0.045),rgba(255,255,255,0.015))] backdrop-blur-2xl shadow-card p-6 sm:p-8 overflow-hidden"
    >
      <div
        className="absolute -top-1/3 left-1/2 -translate-x-1/2 w-[120%] h-[60%] pointer-events-none"
        style={{ background: "radial-gradient(ellipse at top, rgba(109,140,255,0.16), transparent 70%)" }}
      />

      <div className="relative z-10 flex flex-col gap-6">
        {/* URL input */}
        <div className="flex items-center gap-2 bg-panel-solid border border-border rounded-2xl px-2 py-1.5 pl-4 focus-within:border-accent focus-within:ring-4 focus-within:ring-accent/15 transition-all">
          <Link2 className="h-4 w-4 text-white/30 shrink-0" />
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste a YouTube video, Shorts, or playlist URL…"
            className="flex-1 min-w-0 bg-transparent outline-none text-sm py-3 placeholder:text-white/30"
          />
          <button
            type="button"
            onClick={handlePaste}
            className="shrink-0 flex items-center gap-1.5 text-xs font-mono text-white/50 hover:text-white bg-white/5 hover:bg-white/10 border border-border rounded-lg px-3 py-2 transition-colors"
          >
            <Clipboard className="h-3.5 w-3.5" />
            Paste
          </button>
        </div>

        {isRecognized && (
          <motion.span
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="-mt-3 inline-flex w-fit items-center gap-1.5 text-xs font-mono text-cyan bg-cyan/10 border border-cyan/25 rounded-full px-3 py-1"
          >
            <Sparkles className="h-3 w-3" /> YouTube link recognized
          </motion.span>
        )}

        {/* Format / Quality / Language row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Select label="Download Format" value={kind} options={FORMAT_KIND_OPTIONS} onChange={(v) => setKind(v as FormatKind)} />
          <Select label="Quality" value={quality} options={qualityOptions} onChange={setQuality} />
          <Combobox
            label="Language"
            value={language}
            placeholder={kind === "subtitles" ? "Search caption language…" : "Search dub language…"}
            options={COMMON_LANGUAGES.map((l) => ({ code: l.code, name: l.name }))}
            extraOption={kind !== "subtitles" ? { code: "", name: "Default (original)" } : undefined}
            onChange={setLanguage}
          />
        </div>

        {/* Advanced settings */}
        <div>
          <button
            type="button"
            onClick={() => setAdvancedOpen((o) => !o)}
            aria-expanded={advancedOpen}
            className="w-full flex items-center justify-between gap-2 rounded-xl border border-border bg-panel px-4 py-3 text-sm font-semibold hover:border-border-strong hover:bg-white/5 transition-colors"
          >
            <span className="flex items-center gap-2">
              <Scissors className="h-3.5 w-3.5 text-white/40" />
              Advanced Settings
            </span>
            <ChevronDown className={cn("h-4 w-4 text-white/40 transition-transform", advancedOpen && "rotate-180 text-cyan")} />
          </button>

          <AnimatePresence initial={false}>
            {advancedOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <div className="mt-3 rounded-xl border border-border bg-panel p-4 flex flex-col gap-4">
                  {kind !== "subtitles" && (
                    <>
                      <div className="flex flex-wrap items-end gap-3">
                        <div className="flex flex-col gap-2 flex-1 min-w-[110px]">
                          <label className="text-xs text-white/50 font-medium">Start Time</label>
                          <input
                            type="text"
                            disabled={!clipEnabled}
                            value={startTime}
                            onChange={(e) => setStartTime(e.target.value)}
                            placeholder="00:00:10"
                            className="input-base font-mono text-sm disabled:opacity-40"
                          />
                        </div>
                        <div className="flex flex-col gap-2 flex-1 min-w-[110px]">
                          <label className="text-xs text-white/50 font-medium">End Time</label>
                          <input
                            type="text"
                            disabled={!clipEnabled}
                            value={endTime}
                            onChange={(e) => setEndTime(e.target.value)}
                            placeholder="00:00:40"
                            className="input-base font-mono text-sm disabled:opacity-40"
                          />
                        </div>
                        <label className="flex items-center gap-2 text-sm text-white/80 pb-3 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={clipEnabled}
                            onChange={(e) => {
                              setClipEnabled(e.target.checked);
                              if (!e.target.checked) setClipError(null);
                            }}
                            className="h-4 w-4 accent-accent"
                          />
                          Clip Mode
                        </label>
                      </div>
                      {clipError && <p className="text-xs text-red-400 -mt-2">{clipError}</p>}

                      <div className="h-px bg-border" />

                      <div className="flex flex-wrap items-end gap-5">
                        <label className="flex items-center gap-2 text-sm text-white/80 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={extendedDuration}
                            onChange={(e) => setExtendedDuration(e.target.checked)}
                            className="h-4 w-4 accent-accent"
                          />
                          Extended Duration
                        </label>
                        {extendedDuration && (
                          <div className="flex flex-col gap-2">
                            <label className="text-xs text-white/50 font-medium">Max Duration (min)</label>
                            <input
                              type="number"
                              min={1}
                              value={maxDuration}
                              onChange={(e) => setMaxDuration(e.target.value)}
                              className="input-base font-mono text-sm w-32"
                            />
                          </div>
                        )}
                        {kind === "video" && (
                          <label className="flex items-center gap-2 text-sm text-white/80 cursor-pointer select-none">
                            <input type="checkbox" checked={noMerge} onChange={(e) => setNoMerge(e.target.checked)} className="h-4 w-4 accent-accent" />
                            No Merge
                            <span
                              title="Returns separate audio+video streams as a ZIP instead of one merged file."
                              className="grid place-items-center h-4 w-4 rounded-full bg-white/10 text-[10px] text-white/50 cursor-help"
                            >
                              ⓘ
                            </span>
                          </label>
                        )}
                      </div>

                      <div className="h-px bg-border" />

                      <div className="flex items-center gap-3">
                        <span className="text-xs text-white/50 font-medium">Engine</span>
                        <div className="flex rounded-lg border border-border overflow-hidden text-xs font-mono">
                          {(["legacy", "v2"] as const).map((e) => (
                            <button
                              key={e}
                              type="button"
                              onClick={() => setEngine(e)}
                              className={cn(
                                "px-3 py-1.5 transition-colors",
                                engine === e ? "bg-accent/25 text-white" : "bg-transparent text-white/50 hover:text-white"
                              )}
                            >
                              {e === "legacy" ? "Legacy" : "v2"}
                            </button>
                          ))}
                        </div>
                        {engine === "v2" && (
                          <span className="text-xs text-amber-300/80">v2 skips metadata + clip/duration/no-merge options.</span>
                        )}
                      </div>
                    </>
                  )}

                  {kind === "subtitles" && (
                    <p className="text-sm text-white/50">
                      Subtitles use their own dedicated job — clip range, extended duration, and no-merge don&rsquo;t apply.
                    </p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <Button onClick={handleDownload} disabled={state.status === "fetching" || state.status === "queued" || state.status === "downloading"}>
          {state.status === "fetching" || state.status === "queued" || state.status === "downloading" ? "Working…" : "Download"}
        </Button>

        <AnimatePresence>
          {state.status !== "idle" && <ProgressResultCard state={state} />}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
