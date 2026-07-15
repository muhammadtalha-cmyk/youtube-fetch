import { NextRequest } from "next/server";
import { handleRoute, ok } from "@/lib/routeHelpers";
import * as downloadService from "@/lib/downloadService";

export async function POST(req: NextRequest) {
  return handleRoute(async () => {
    const body = await req.json().catch(() => ({}));

    const result = await downloadService.start(body.url, body.format, {
      audioQuality: body.audio_quality,
      allowExtendedDuration: Boolean(body.allow_extended_duration),
      maxDuration: body.max_duration,
      noMerge: Boolean(body.no_merge),
      audioLanguage: body.audio_language,
      clipEnabled: Boolean(body.clip_enabled),
      startTime: body.start_time,
      endTime: body.end_time,
    });

    return ok(result as unknown as Record<string, unknown>);
  });
}
