export interface VideoMetadata {
  title?: string;
  thumbnail?: string;
  duration?: string | number;
  uploader?: string;
  view_count?: string | number;
  upload_date?: string;
  description?: string;
  filesize?: string | number;
}

export interface FetchResult {
  job_id: string | null;
  url_type: string;
  metadata: VideoMetadata;
  raw_status?: string;
  download_url?: string | null;
}

export interface FetchV2Result {
  job_id: string | null;
  url_type: string;
  success?: boolean;
  download_url?: string | null;
  progress_url?: string | null;
}

export interface ProgressResult {
  status: string;
  percent: number | null;
  eta?: string | number | null;
  speed?: string | number | null;
  download_url?: string | null;
  text?: string | null;
}

export interface SubtitleResult {
  job_id: string | null;
  progress_url: string | null;
  download_url: string | null;
  status: string;
}

export interface ApiErrorShape {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

export type DownloadStatus = "idle" | "fetching" | "queued" | "downloading" | "completed" | "failed";

export interface HistoryEntry {
  id: string;
  title: string;
  thumbnail?: string;
  format: string;
  status: DownloadStatus | string;
  downloadUrl?: string | null;
  createdAt: number;
  meta?: Record<string, unknown>;
}
