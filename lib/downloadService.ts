/**
 * Download service.
 *
 * Orchestrates URL validation and the confirmed Video Download API
 * endpoints to (1) start a job and surface whatever metadata comes back,
 * and (2) advance/poll an already-started job.
 *
 * Design choice, carried over from the original backend: "Fetch" and
 * "Download" share a single provider job. /ajax/download.php?add_info=1
 * is the only documented way this API exposes metadata (title/thumbnail),
 * and it is itself a download job -- there's no separate free "info only"
 * endpoint. So the Fetch step *starts* the real job (capturing metadata
 * as a side effect) and Download simply resumes polling that job id.
 */
import * as client from "./apiClient";
import {
  normalizeAudioLanguage,
  normalizeAudioQuality,
  normalizeMaxDuration,
  normalizeYoutubeUrl,
  parseClipTime,
  validateClipRange,
} from "./validators";
import { InvalidResponseError } from "./errors";
import type { FetchResult, FetchV2Result, ProgressResult } from "@/types";

const AUDIO_FORMATS = new Set(["mp3", "m4a"]);

export interface StartOptions {
  audioQuality?: string | null;
  allowExtendedDuration?: boolean;
  maxDuration?: number | string | null;
  noMerge?: boolean;
  audioLanguage?: string | null;
  clipEnabled?: boolean;
  startTime?: string | number | null;
  endTime?: string | number | null;
}

export async function start(rawUrl: string, fmt: string, opts: StartOptions = {}): Promise<FetchResult> {
  if (!fmt || !String(fmt).trim()) throw new InvalidResponseError("A format is required.");
  const format = String(fmt).trim();

  const urlInfo = normalizeYoutubeUrl(rawUrl);

  let normalizedAudioQuality: string | null = null;
  if (AUDIO_FORMATS.has(format.toLowerCase()) && opts.audioQuality) {
    normalizedAudioQuality = normalizeAudioQuality(opts.audioQuality);
  }

  let normalizedMaxDuration: number | null = null;
  if (opts.allowExtendedDuration) {
    normalizedMaxDuration = normalizeMaxDuration(opts.maxDuration);
  }

  const normalizedAudioLanguage = opts.audioLanguage ? normalizeAudioLanguage(opts.audioLanguage) : null;

  let startSeconds: number | null = null;
  let endSeconds: number | null = null;
  if (opts.clipEnabled) {
    startSeconds = parseClipTime(opts.startTime, "Start time");
    endSeconds = parseClipTime(opts.endTime, "End time");
    validateClipRange(startSeconds, endSeconds);
  }

  const raw = await client.legacyDownload(urlInfo.url, format, {
    addInfo: true,
    audioQuality: normalizedAudioQuality,
    allowExtendedDuration: opts.allowExtendedDuration,
    maxDuration: normalizedMaxDuration,
    noMerge: opts.noMerge,
    audioLanguage: normalizedAudioLanguage,
    startTime: startSeconds,
    endTime: endSeconds,
  });

  const jobId = raw.id || raw.job_id || null;
  const info = typeof raw.info === "object" && raw.info !== null ? raw.info : {};

  const metadataRaw: Record<string, unknown> = {
    title: info.title || raw.title,
    thumbnail: info.image || raw.image || raw.thumbnail,
    duration: info.duration || raw.duration,
    uploader: info.author || info.uploader || raw.uploader,
    view_count: info.view_count || raw.view_count,
    upload_date: info.upload_date || raw.upload_date,
    description: info.description || raw.description,
    filesize: raw.filesize || raw.size,
  };
  const metadata = Object.fromEntries(Object.entries(metadataRaw).filter(([, v]) => v != null));

  return {
    job_id: jobId,
    url_type: urlInfo.type,
    metadata,
    raw_status: raw.status,
    download_url: raw.download_url ?? null,
  };
}

export async function startV2(rawUrl: string, fmt: string, waitForReady = false): Promise<FetchV2Result> {
  const urlInfo = normalizeYoutubeUrl(rawUrl);
  const raw = await client.downloadV2(urlInfo.url, String(fmt).trim(), waitForReady);

  return {
    job_id: raw.id ?? null,
    url_type: urlInfo.type,
    success: raw.success,
    download_url: raw.url ?? null,
    progress_url: raw.progress_url ?? null,
  };
}

export async function checkProgress(jobId: string): Promise<ProgressResult> {
  const raw = await client.progress(jobId);

  let percent: number | null = null;
  if (raw.progress != null) {
    const n = Number(raw.progress);
    percent = Number.isNaN(n) ? null : Math.round((n / 10) * 10) / 10; // docs: 0-1000 scale
  }

  return {
    status: raw.status || "processing",
    percent,
    eta: raw.eta ?? null,
    speed: raw.speed ?? null,
    download_url: raw.download_url ?? null,
    text: raw.text ?? null,
  };
}
