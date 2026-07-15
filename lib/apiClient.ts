/**
 * API client for the Video Download API (https://video-download-api.com/api/docs).
 *
 * Wraps exactly the endpoints confirmed from the official documentation:
 *
 *   GET /api/v2/download   -> submit a "Download v2" job
 *                              params: url, format, apikey, worker_prepare (optional)
 *                              response: {success, id, url|null, progress_url?}
 *
 *   GET /ajax/download.php -> submit a "legacy" download job
 *                              params: format, url, apikey, add_info (0/1)
 *                              optional params (per updated docs):
 *                                audio_quality, allow_extended_duration,
 *                                max_duration, no_merge, audio_language,
 *                                start_time / end_time
 *                              response: {id, ...} then poll progress
 *
 *   GET /ajax/progress.php -> poll a job started by either download endpoint
 *                              params: id
 *                              response includes numeric "progress" (0-1000)
 *                              and, once done, "download_url"
 *
 *   GET /ajax/subtitles    -> request a subtitle/transcript job
 *                              params: url, api (the api key), lang, format
 *                              response includes "progress_url" to poll
 *
 * No other endpoints, parameters, or response fields are assumed. Every
 * field access below is defensive so that fields the docs don't
 * explicitly promise never crash the app.
 */
import { Config } from "./config";
import {
  ConfigurationError,
  InvalidAPIKeyError,
  InvalidResponseError,
  JobFailedError,
  JobTimeoutError,
  QuotaExceededError,
  RateLimitError,
  UpstreamTimeoutError,
  UpstreamUnavailableError,
  VideoUnavailableError,
} from "./errors";

type Json = Record<string, any>;

function debugLog(...args: unknown[]) {
  if (process.env.NODE_ENV !== "production" || process.env.API_DEBUG === "1") {
    // eslint-disable-next-line no-console
    console.debug("[video-download-api]", ...args);
  }
}

async function fetchWithTimeout(url: string, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal, cache: "no-store" });
  } catch (err: any) {
    if (err?.name === "AbortError") throw new UpstreamTimeoutError();
    throw new UpstreamUnavailableError();
  } finally {
    clearTimeout(timer);
  }
}

function buildQuery(params: Record<string, unknown>): string {
  const usp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") usp.set(k, String(v));
  }
  return usp.toString();
}

async function parseResponse(response: Response): Promise<Json> {
  if (response.status === 401 || response.status === 403) throw new InvalidAPIKeyError();
  if (response.status === 429) throw new RateLimitError();
  if (response.status === 402) throw new QuotaExceededError();
  if (response.status === 504) throw new UpstreamTimeoutError();
  if (response.status >= 500) throw new UpstreamUnavailableError();

  const contentType = response.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("json")) {
    const text = await response.text().catch(() => "");
    debugLog("non-json response", response.status, contentType, text.slice(0, 500));
    throw new InvalidResponseError("The video download service returned a non-JSON response.", {
      status_code: response.status,
      content_type: contentType,
    });
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new InvalidResponseError("The video download service returned a response that couldn't be parsed.");
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new InvalidResponseError("Unexpected response shape from the video download service.");
  }

  const obj = data as Json;
  if (obj.success === false || obj.error) raiseForProviderError(response.status, obj);
  if (response.status >= 400) raiseForProviderError(response.status, obj);

  return obj;
}

function raiseForProviderError(statusCode: number, data: Json): never {
  const rawMessage = String(data.error || data.message || data.text || "Unknown provider error");
  const lowered = rawMessage.toLowerCase();

  if (["private", "deleted", "unavailable", "age restrict", "region", "not found"].some((t) => lowered.includes(t))) {
    throw new VideoUnavailableError({ provider_message: rawMessage });
  }
  if (lowered.includes("quota") || lowered.includes("credit")) {
    throw new QuotaExceededError({ provider_message: rawMessage });
  }
  if (lowered.includes("rate limit") || lowered.includes("too many")) {
    throw new RateLimitError({ provider_message: rawMessage });
  }
  if (lowered.includes("api key") || lowered.includes("apikey") || lowered.includes("unauthorized")) {
    throw new InvalidAPIKeyError({ provider_message: rawMessage });
  }
  throw new InvalidResponseError("The video download service reported an error.", {
    provider_message: rawMessage,
    status_code: statusCode,
  });
}

async function get(path: string, params: Record<string, unknown>): Promise<Json> {
  if (!Config.isConfigured()) throw new ConfigurationError();

  const qs = buildQuery(params);
  const url = `${Config.baseUrl()}${path}?${qs}`;
  const safeUrl = Config.apiKey ? url.replaceAll(Config.apiKey, "***") : url;
  debugLog("GET", safeUrl);

  const response = await fetchWithTimeout(url, Config.requestTimeoutMs);
  const body = await response.clone().text().catch(() => "");
  debugLog("RAW RESPONSE", safeUrl, "status=", response.status, "body=", body.slice(0, 2000));

  return parseResponse(response);
}

async function getAbsolute(absoluteUrl: string): Promise<Json> {
  const response = await fetchWithTimeout(absoluteUrl, Config.requestTimeoutMs);
  return parseResponse(response);
}

// ------------------------------------------------------------------
// Documented endpoints
// ------------------------------------------------------------------
export async function downloadV2(url: string, fmt: string, waitForReady = false): Promise<Json> {
  const params: Record<string, unknown> = { url, format: fmt, apikey: Config.apiKey };
  if (waitForReady) params.worker_prepare = 1;
  return get("/api/v2/download", params);
}

export interface LegacyDownloadOptions {
  addInfo?: boolean;
  audioQuality?: string | null;
  allowExtendedDuration?: boolean;
  maxDuration?: number | null;
  noMerge?: boolean;
  audioLanguage?: string | null;
  startTime?: number | null;
  endTime?: number | null;
}

export async function legacyDownload(url: string, fmt: string, opts: LegacyDownloadOptions = {}): Promise<Json> {
  const params: Record<string, unknown> = {
    format: fmt,
    url,
    apikey: Config.apiKey,
    add_info: opts.addInfo === false ? 0 : 1,
  };

  if (opts.audioQuality) params.audio_quality = opts.audioQuality;

  if (opts.allowExtendedDuration) {
    params.allow_extended_duration = 1;
    if (opts.maxDuration != null) params.max_duration = opts.maxDuration;
  }

  if (opts.noMerge) params.no_merge = 1;
  if (opts.audioLanguage) params.audio_language = opts.audioLanguage;
  if (opts.startTime != null) params.start_time = opts.startTime;
  if (opts.endTime != null) params.end_time = opts.endTime;

  return get("/ajax/download.php", params);
}

export async function progress(jobId: string): Promise<Json> {
  return get("/ajax/progress.php", { id: jobId });
}

export async function requestSubtitles(url: string, lang?: string | null, fmt?: string | null): Promise<Json> {
  return get("/ajax/subtitles", { url, api: Config.apiKey, lang: lang || undefined, format: fmt || undefined });
}

export async function fetchAbsolute(absoluteUrl: string): Promise<Json> {
  return getAbsolute(absoluteUrl);
}

// ------------------------------------------------------------------
// Shared polling helper
// ------------------------------------------------------------------
function progressComplete(value: unknown): boolean {
  const n = Number(value);
  return !Number.isNaN(n) && n >= 1000;
}

export async function pollUntilReady(jobId: string, onUpdate?: (data: Json) => void): Promise<Json> {
  let attempts = 0;
  while (attempts < Config.pollMaxAttempts) {
    const data = await progress(jobId);
    onUpdate?.(data);

    const status = String(data.status || "").toLowerCase();
    if (data.download_url) return data;
    if (data.progress != null && progressComplete(data.progress)) return data;
    if (status === "error" || status === "failed") throw new JobFailedError({ provider_status: status });

    attempts += 1;
    await new Promise((r) => setTimeout(r, Config.pollIntervalMs));
  }
  throw new JobTimeoutError();
}
