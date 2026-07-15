import { NextRequest } from "next/server";
import { handleRoute, ok } from "@/lib/routeHelpers";
import * as downloadService from "@/lib/downloadService";

export async function POST(req: NextRequest) {
  return handleRoute(async () => {
    const body = await req.json().catch(() => ({}));
    const result = await downloadService.startV2(body.url, body.format, Boolean(body.wait_for_ready));
    return ok(result as unknown as Record<string, unknown>);
  });
}
