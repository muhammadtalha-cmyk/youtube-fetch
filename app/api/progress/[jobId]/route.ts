import { handleRoute, ok } from "@/lib/routeHelpers";
import * as downloadService from "@/lib/downloadService";

export async function GET(_req: Request, { params }: { params: { jobId: string } }) {
  return handleRoute(async () => {
    const result = await downloadService.checkProgress(params.jobId);
    return ok(result as unknown as Record<string, unknown>);
  });
}
