import { NextResponse } from "next/server";
import { AppError } from "./errors";

export function ok(data: Record<string, unknown>, init?: number) {
  return NextResponse.json({ success: true, ...data }, { status: init ?? 200 });
}

export async function handleRoute(fn: () => Promise<NextResponse>): Promise<NextResponse> {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof AppError) {
      return NextResponse.json(err.toJSON(), { status: err.status });
    }
    // eslint-disable-next-line no-console
    console.error("Unhandled route error:", err);
    return NextResponse.json(
      { success: false, error: { code: "internal_error", message: "An unexpected server error occurred." } },
      { status: 500 }
    );
  }
}
