"use client";
import { motion } from "framer-motion";
import { AlertCircle, Download as DownloadIcon } from "lucide-react";
import { CircularProgress } from "./CircularProgress";
import { formatDuration, formatBytes } from "@/lib/utils";

interface Props {
  state: {
    status: "idle" | "fetching" | "queued" | "downloading" | "completed" | "failed";
    percent: number | null;
    eta: string | number | null;
    speed: string | number | null;
    metadata: { title?: string; thumbnail?: string; duration?: string | number; filesize?: string | number } | null;
    downloadUrl: string | null;
    error: string | null;
  };
}

const STATUS_LABEL: Record<string, string> = {
  fetching: "Fetching info…",
  queued: "Queued…",
  downloading: "Downloading…",
  completed: "Download complete",
  failed: "Download failed",
};

export function ProgressResultCard({ state }: Props) {
  const isError = state.status === "failed";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.98 }}
      transition={{ type: "spring", stiffness: 300, damping: 28 }}
      className="rounded-2xl border border-border bg-panel backdrop-blur-xl p-4 sm:p-5 flex items-center gap-4"
    >
      <CircularProgress percent={state.percent} status={state.status === "idle" ? "fetching" : state.status} />

      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold ${isError ? "text-red-400" : "text-white"}`}>
          {STATUS_LABEL[state.status] || "Working…"}
        </p>
        <p className="text-xs text-white/40 font-mono mt-0.5">
          {isError
            ? state.error || "Something went wrong."
            : [state.speed && `${state.speed} speed`, state.eta && `ETA ${state.eta}`].filter(Boolean).join(" · ") ||
              (state.percent != null ? `${state.percent}%` : "Working…")}
        </p>
      </div>

      {state.metadata?.thumbnail && !isError && (
        <img
          src={state.metadata.thumbnail}
          alt=""
          className="hidden sm:block h-12 w-20 rounded-lg object-cover border border-border shrink-0"
        />
      )}

      <div className="hidden md:block min-w-0 max-w-[220px]">
        {!isError && state.metadata?.title && (
          <>
            <p className="text-xs font-medium text-white/80 truncate">{state.metadata.title}</p>
            <p className="text-[11px] text-white/40 font-mono mt-0.5">
              {[formatBytes(state.metadata.filesize), formatDuration(state.metadata.duration as any)].filter(Boolean).join(" · ")}
            </p>
          </>
        )}
      </div>

      {state.status === "completed" && state.downloadUrl && (
        <a
          href={state.downloadUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 flex items-center gap-1.5 text-xs font-semibold text-cyan bg-cyan/10 hover:bg-cyan/20 border border-cyan/30 rounded-lg px-3.5 py-2.5 transition-colors"
        >
          <DownloadIcon className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Save file</span>
        </a>
      )}
      {isError && <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />}
    </motion.div>
  );
}
