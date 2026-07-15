import { NextResponse } from "next/server";
import { Config } from "@/lib/config";

export async function GET() {
  return NextResponse.json({
    success: true,
    configured: Config.isConfigured(),
    api_host: Config.apiHost,
  });
}
