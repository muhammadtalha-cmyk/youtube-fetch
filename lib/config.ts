/**
 * Centralized environment config. Nothing outside this file reads
 * process.env directly, and the API key never crosses into client code
 * (this module is only ever imported from Route Handlers / other
 * server-only lib modules).
 */
export const Config = {
  apiKey: (process.env.VIDEO_DOWNLOAD_API_KEY || "").trim(),
  apiHost: (process.env.VIDEO_DOWNLOAD_API_HOST || "p.savenow.to").trim(),
  apiScheme: (process.env.VIDEO_DOWNLOAD_API_SCHEME || "https").trim(),

  requestTimeoutMs: Number(process.env.REQUEST_TIMEOUT_MS || 15000),
  pollIntervalMs: Number(process.env.POLL_INTERVAL_MS || 1500),
  pollMaxAttempts: Number(process.env.POLL_MAX_ATTEMPTS || 120),

  baseUrl(): string {
    return `${this.apiScheme}://${this.apiHost}`;
  },

  isConfigured(): boolean {
    return Boolean(this.apiKey);
  },
};
