/**
 * Application-level errors. Every failure mode the API client / services
 * can produce is modeled explicitly here so route handlers translate them
 * into clean JSON instead of leaking stack traces or the API key.
 */
export class AppError extends Error {
  status: number = 500;
  code: string = "internal_error";
  details?: Record<string, unknown>;

  constructor(message: string, opts?: { code?: string; status?: number; details?: Record<string, unknown> }) {
    super(message);
    if (opts?.code) this.code = opts.code;
    if (opts?.status) this.status = opts.status;
    this.details = opts?.details;
  }

  toJSON() {
    return {
      success: false,
      error: {
        code: this.code,
        message: this.message,
        ...(this.details ? { details: this.details } : {}),
      },
    };
  }
}

export class InvalidURLError extends AppError {
  constructor(message = "That doesn't look like a supported video URL.", details?: Record<string, unknown>) {
    super(message, { code: "invalid_url", status: 400, details });
  }
}
export class ValidationError extends AppError {
  constructor(message = "Some of the provided options are invalid.", details?: Record<string, unknown>) {
    super(message, { code: "validation_error", status: 400, details });
  }
}
export class ConfigurationError extends AppError {
  constructor() {
    super("The server is missing a Video Download API key. Add VIDEO_DOWNLOAD_API_KEY to your .env.local file.", {
      code: "not_configured",
      status: 500,
    });
  }
}
export class InvalidAPIKeyError extends AppError {
  constructor(details?: Record<string, unknown>) {
    super("The configured API key was rejected by the Video Download API.", {
      code: "invalid_api_key",
      status: 401,
      details,
    });
  }
}
export class RateLimitError extends AppError {
  constructor(details?: Record<string, unknown>) {
    super("Too many requests right now. Please wait a moment and try again.", {
      code: "rate_limited",
      status: 429,
      details,
    });
  }
}
export class QuotaExceededError extends AppError {
  constructor(details?: Record<string, unknown>) {
    super("The API account has run out of available credits/quota.", {
      code: "quota_exceeded",
      status: 402,
      details,
    });
  }
}
export class UpstreamTimeoutError extends AppError {
  constructor() {
    super("The video provider took too long to respond. Please try again.", {
      code: "upstream_timeout",
      status: 504,
    });
  }
}
export class UpstreamUnavailableError extends AppError {
  constructor() {
    super("The video download service is temporarily unavailable.", {
      code: "upstream_unavailable",
      status: 502,
    });
  }
}
export class InvalidResponseError extends AppError {
  constructor(message = "The video download service returned an unexpected response.", details?: Record<string, unknown>) {
    super(message, { code: "invalid_upstream_response", status: 502, details });
  }
}
export class VideoUnavailableError extends AppError {
  constructor(details?: Record<string, unknown>) {
    super("This video can't be processed (it may be private, deleted, age-restricted, or region-restricted).", {
      code: "video_unavailable",
      status: 422,
      details,
    });
  }
}
export class SubtitleUnavailableError extends AppError {
  constructor(message = "No subtitles/transcript are available for this video in the requested language.") {
    super(message, { code: "subtitle_unavailable", status: 404 });
  }
}
export class JobFailedError extends AppError {
  constructor(details?: Record<string, unknown>) {
    super("The download job failed on the provider's side.", { code: "job_failed", status: 422, details });
  }
}
export class JobTimeoutError extends AppError {
  constructor() {
    super("The download is taking longer than expected. Please try again in a bit.", {
      code: "job_timeout",
      status: 504,
    });
  }
}
