import { NextRequest } from "next/server";
import { handleRoute, ok } from "@/lib/routeHelpers";
import * as subtitleService from "@/lib/subtitleService";

export async function POST(req: NextRequest) {
  return handleRoute(async () => {
    const body = await req.json().catch(() => ({}));
    const result = await subtitleService.checkProgress(body.job_id, body.progress_url);
    return ok(result as unknown as Record<string, unknown>);
  });
}
