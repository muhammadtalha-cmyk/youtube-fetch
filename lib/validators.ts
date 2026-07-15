/**
 * Input validation.
 *
 * The Video Download API's public docs describe YouTube as the supported
 * source (its examples are exclusively youtube.com / youtu.be URLs). We
 * validate against YouTube URL shapes explicitly and never invent a list
 * of "other supported platforms" that wasn't documented.
 */
import { InvalidURLError, ValidationError } from "./errors";

const YOUTUBE_HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be"]);

export const AUDIO_QUALITY_VALUES = ["64", "96", "128", "192", "256", "320"] as const;
export const DEFAULT_MAX_DURATION_MINUTES = 240;

const LANGUAGE_CODE_RE = /^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})?$/;
const SECONDS_RE = /^\d+(\.\d+)?$/;
const CLOCK_RE = /^\d{1,2}(:\d{2}){1,2}$/;

export type UrlType = "video" | "shorts" | "playlist" | "live";

export interface NormalizedUrl {
  url: string;
  type: UrlType;
  videoId: string | null;
}

export function normalizeYoutubeUrl(rawUrl: string | undefined | null): NormalizedUrl {
  if (!rawUrl || typeof rawUrl !== "string") throw new InvalidURLError();
  let url = rawUrl.trim();
  if (!url) throw new InvalidURLError();
  if (!/^https?:\/\//i.test(url)) url = `https://${url}`;

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new InvalidURLError();
  }

  const host = parsed.hostname.toLowerCase();
  if (!YOUTUBE_HOSTS.has(host)) {
    throw new InvalidURLError("Only YouTube URLs are supported (youtube.com or youtu.be).");
  }

  let type: UrlType = "video";
  let videoId: string | null = null;

  if (host === "youtu.be") {
    videoId = parsed.pathname.replace(/^\//, "").split("/")[0] || null;
  } else if (parsed.pathname.includes("/shorts/")) {
    type = "shorts";
    videoId = parsed.pathname.split("/shorts/")[1]?.split("/")[0] || null;
  } else if (parsed.pathname.startsWith("/playlist")) {
    type = "playlist";
    videoId = parsed.searchParams.get("list");
  } else if (parsed.pathname.startsWith("/watch")) {
    videoId = parsed.searchParams.get("v");
  } else if (parsed.pathname.startsWith("/live/")) {
    type = "live";
    videoId = parsed.pathname.split("/live/")[1]?.split("/")[0] || null;
  }

  if (!videoId && type !== "playlist") {
    throw new InvalidURLError("Couldn't find a video ID in that URL.");
  }

  return { url, type, videoId };
}

export function normalizeAudioQuality(value: unknown): string | null {
  if (value == null) return null;
  const v = String(value).trim().toLowerCase().replace("kbps", "").trim();
  if (!v) return null;
  if (!(AUDIO_QUALITY_VALUES as readonly string[]).includes(v)) {
    throw new ValidationError(`Audio quality must be one of: ${AUDIO_QUALITY_VALUES.map((q) => `${q} kbps`).join(", ")}.`);
  }
  return v;
}

export function normalizeMaxDuration(value: unknown): number {
  if (value == null || String(value).trim() === "") return DEFAULT_MAX_DURATION_MINUTES;
  const minutes = Number(value);
  if (!Number.isFinite(minutes)) throw new ValidationError("Maximum duration must be a whole number of minutes.");
  const rounded = Math.trunc(minutes);
  if (rounded <= 0) throw new ValidationError("Maximum duration must be greater than zero.");
  return rounded;
}

export function normalizeAudioLanguage(value: unknown): string | null {
  if (value == null) return null;
  const v = String(value).trim();
  if (!v) return null;
  if (!LANGUAGE_CODE_RE.test(v)) {
    throw new ValidationError("Audio language must be a language code like 'en', 'ur', or 'pt-BR'.");
  }
  return v.toLowerCase();
}

export function parseClipTime(value: unknown, fieldName: string): number {
  if (value == null || String(value).trim() === "") {
    throw new ValidationError(`${fieldName} is required when Download Clip is enabled.`);
  }
  const v = String(value).trim();
  let seconds: number;

  if (SECONDS_RE.test(v)) {
    seconds = parseFloat(v);
  } else if (CLOCK_RE.test(v)) {
    const parts = v.split(":").map((p) => parseInt(p, 10));
    let hours = 0, minutes: number, secs: number;
    if (parts.length === 2) {
      [minutes, secs] = parts as [number, number];
    } else {
      [hours, minutes, secs] = parts as [number, number, number];
    }
    if (minutes >= 60 || secs >= 60) throw new ValidationError(`${fieldName} isn't a valid HH:MM:SS time.`);
    seconds = hours * 3600 + minutes * 60 + secs;
  } else {
    throw new ValidationError(`${fieldName} must be in HH:MM:SS format or a number of seconds.`);
  }

  if (seconds < 0) throw new ValidationError(`${fieldName} can't be negative.`);
  return Math.trunc(seconds);
}

export function validateClipRange(startSeconds: number, endSeconds: number): void {
  if (endSeconds <= startSeconds) throw new ValidationError("End time must be greater than start time.");
}
