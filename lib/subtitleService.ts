/**
 * Subtitle / transcript service.
 *
 * Wraps the single documented subtitle endpoint. The docs do not expose
 * any subtitle-language-discovery mechanism for this API, so this service
 * never invents or hardcodes a per-video language list -- the caller must
 * supply a language code (the UI offers a curated searchable list of
 * common codes, but it is not a claim that those are the languages
 * available on any specific video).
 */
import * as client from "./apiClient";
import { normalizeYoutubeUrl } from "./validators";
import { SubtitleUnavailableError } from "./errors";
import type { SubtitleResult, ProgressResult } from "@/types";

export async function requestSubtitles(rawUrl: string, lang?: string | null, fmt?: string | null): Promise<SubtitleResult> {
  const urlInfo = normalizeYoutubeUrl(rawUrl);
  const raw = await client.requestSubtitles(urlInfo.url, lang, fmt);

  const progressUrl = raw.progress_url ?? null;
  const jobId = raw.id ?? null;

  if (!progressUrl && !jobId && !raw.download_url) {
    throw new SubtitleUnavailableError();
  }

  return {
    job_id: jobId,
    progress_url: progressUrl,
    download_url: raw.download_url ?? null,
    status: raw.status || "processing",
  };
}

export async function checkProgress(jobId?: string | null, progressUrl?: string | null): Promise<ProgressResult> {
  let raw;
  if (progressUrl) {
    raw = await client.fetchAbsolute(progressUrl);
  } else if (jobId) {
    raw = await client.progress(jobId);
  } else {
    throw new SubtitleUnavailableError("No subtitle job reference to check.");
  }

  let percent: number | null = null;
  if (raw.progress != null) {
    const n = Number(raw.progress);
    percent = Number.isNaN(n) ? null : Math.round((n / 10) * 10) / 10;
  }

  return {
    status: raw.status || "processing",
    percent,
    download_url: raw.download_url ?? null,
  };
}
