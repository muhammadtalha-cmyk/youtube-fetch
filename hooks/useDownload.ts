"use client";
import { useCallback, useRef, useState } from "react";
import type { DownloadStatus, FetchResult, ProgressResult, VideoMetadata } from "@/types";

const POLL_MS = 1500;
const MAX_POLLS = 240;

export interface StartParams {
  url: string;
  format: string;
  engine: "legacy" | "v2";
  audioQuality?: string;
  allowExtendedDuration?: boolean;
  maxDuration?: string;
  noMerge?: boolean;
  audioLanguage?: string;
  clipEnabled?: boolean;
  startTime?: string;
  endTime?: string;
}

interface DownloadState {
  status: DownloadStatus;
  percent: number | null;
  eta: string | number | null;
  speed: string | number | null;
  metadata: VideoMetadata | null;
  downloadUrl: string | null;
  error: string | null;
  jobId: string | null;
}

const INITIAL_STATE: DownloadState = {
  status: "idle",
  percent: null,
  eta: null,
  speed: null,
  metadata: null,
  downloadUrl: null,
  error: null,
  jobId: null,
};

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

export function useDownload() {
  const [state, setState] = useState<DownloadState>(INITIAL_STATE);
  const pollAbort = useRef(false);

  const reset = useCallback(() => {
    pollAbort.current = true;
    setState(INITIAL_STATE);
  }, []);

  const poll = useCallback(async (jobId: string) => {
    let attempts = 0;
    pollAbort.current = false;

    while (attempts < MAX_POLLS && !pollAbort.current) {
      let data: ProgressResult;
      try {
        const res = await fetch(`/api/progress/${jobId}`, { cache: "no-store" });
        const json = await res.json();
        if (!res.ok || json.success === false) {
          throw new Error(json?.error?.message || "The download failed.");
        }
        data = json;
      } catch (err: any) {
        setState((s) => ({ ...s, status: "failed", error: err?.message || "The download failed." }));
        return;
      }

      if (pollAbort.current) return;

      setState((s) => ({
        ...s,
        status: data.download_url ? "completed" : "downloading",
        percent: data.percent,
        eta: data.eta ?? null,
        speed: data.speed ?? null,
        downloadUrl: data.download_url ?? s.downloadUrl,
      }));

      if (data.download_url) return;

      const status = String(data.status || "").toLowerCase();
      if (status === "error" || status === "failed") {
        setState((s) => ({ ...s, status: "failed", error: "The download job failed on the provider's side." }));
        return;
      }

      attempts += 1;
      await new Promise((r) => setTimeout(r, POLL_MS));
    }

    if (!pollAbort.current) {
      setState((s) => ({ ...s, status: "failed", error: "The download is taking longer than expected." }));
    }
  }, []);

  const start = useCallback(
    async (params: StartParams) => {
      pollAbort.current = false;
      setState({ ...INITIAL_STATE, status: "fetching" });

      try {
        let result: FetchResult;
        if (params.engine === "v2") {
          result = (await postJson("/api/fetch/v2", { url: params.url, format: params.format })) as unknown as FetchResult;
        } else {
          result = (await postJson("/api/fetch", {
            url: params.url,
            format: params.format,
            audio_quality: params.audioQuality || undefined,
            allow_extended_duration: params.allowExtendedDuration || false,
            max_duration: params.maxDuration || undefined,
            no_merge: params.noMerge || false,
            audio_language: params.audioLanguage || undefined,
            clip_enabled: params.clipEnabled || false,
            start_time: params.startTime || undefined,
            end_time: params.endTime || undefined,
          })) as unknown as FetchResult;
        }

        setState((s) => ({
          ...s,
          jobId: result.job_id,
          metadata: result.metadata || null,
          status: result.download_url ? "completed" : "queued",
          downloadUrl: result.download_url || null,
        }));

        if (result.download_url) return result;
        if (result.job_id) await poll(result.job_id);
        return result;
      } catch (err: any) {
        setState((s) => ({ ...s, status: "failed", error: err?.message || "Something went wrong." }));
        return null;
      }
    },
    [poll]
  );

  return { state, start, reset };
}
