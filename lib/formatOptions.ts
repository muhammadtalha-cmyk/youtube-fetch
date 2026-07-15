export type FormatKind = "video" | "mp3" | "subtitles";

export const FORMAT_KIND_OPTIONS = [
  { value: "video", label: "MP4 Video" },
  { value: "mp3", label: "MP3 Audio" },
  { value: "subtitles", label: "Subtitles" },
];

export const VIDEO_QUALITY_OPTIONS = [
  { value: "1080", label: "1080p" },
  { value: "720", label: "720p" },
  { value: "480", label: "480p" },
  { value: "360", label: "360p" },
];

export const AUDIO_QUALITY_OPTIONS = [
  { value: "320", label: "320 kbps" },
  { value: "256", label: "256 kbps" },
  { value: "192", label: "192 kbps" },
  { value: "128", label: "128 kbps" },
  { value: "96", label: "96 kbps" },
  { value: "64", label: "64 kbps" },
];

export const SUBTITLE_FORMAT_OPTIONS = [
  { value: "srt", label: "SRT" },
  { value: "vtt", label: "VTT" },
  { value: "txt", label: "TXT" },
];

export function qualityOptionsFor(kind: FormatKind) {
  if (kind === "video") return VIDEO_QUALITY_OPTIONS;
  if (kind === "mp3") return AUDIO_QUALITY_OPTIONS;
  return SUBTITLE_FORMAT_OPTIONS;
}

export function defaultQualityFor(kind: FormatKind) {
  return qualityOptionsFor(kind)[0]?.value ?? "";
}
