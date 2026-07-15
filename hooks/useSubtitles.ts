"use client";
import { useCallback, useState } from "react";

const POLL_MS = 1500;
const MAX_POLLS = 200;

interface SubtitleState {
  status: "idle" | "requesting" | "processing" | "completed" | "failed";
  downloadUrl: string | null;
  error: string | null;
}

async function postJson(url: string, body: unknown) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    throw new Error(data?.error?.message || "Something went wrong. Please try again.");
  }
  return data;
}

export function useSubtitles() {
  const [state, setState] = useState<SubtitleState>({ status: "idle", downloadUrl: null, error: null });

  const request = useCallback(async (url: string, lang: string, format?: string) => {
    setState({ status: "requesting", downloadUrl: null, error: null });
    try {
      const result = await postJson("/api/subtitles", { url, lang, format });

      if (result.download_url) {
        setState({ status: "completed", downloadUrl: result.download_url, error: null });
        return;
      }

      setState({ status: "processing", downloadUrl: null, error: null });

      let attempts = 0;
      while (attempts < MAX_POLLS) {
        const prog = await postJson("/api/subtitles/progress", {
          job_id: result.job_id,
          progress_url: result.progress_url,
        });

        if (prog.download_url) {
          setState({ status: "completed", downloadUrl: prog.download_url, error: null });
          return;
        }
        const status = String(prog.status || "").toLowerCase();
        if (status === "error" || status === "failed") {
          setState({ status: "failed", downloadUrl: null, error: "Subtitle generation failed." });
          return;
        }
        attempts += 1;
        await new Promise((r) => setTimeout(r, POLL_MS));
      }
      setState({ status: "failed", downloadUrl: null, error: "Subtitle generation timed out." });
    } catch (err: any) {
      setState({ status: "failed", downloadUrl: null, error: err?.message || "Something went wrong." });
    }
  }, []);

  const reset = useCallback(() => setState({ status: "idle", downloadUrl: null, error: null }), []);

  return { state, request, reset };
}
