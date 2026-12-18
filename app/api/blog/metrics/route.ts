import { NextResponse } from "next/server";
import { getAllMetrics } from "@/app/lib/blog-metrics";

export async function GET() {
  const metrics = await getAllMetrics();
  return NextResponse.json(metrics, {
    headers: { "Cache-Control": "no-store" },
  });
}
