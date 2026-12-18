import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getPostMetrics, incrementPostView } from "@/app/lib/blog-metrics";

type Context = {
  params: Promise<{ slug: string }>;
};

export async function GET(_req: NextRequest, { params }: Context) {
  const { slug } = await params;
  const metrics = await getPostMetrics(slug);
  if (!metrics) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }
  return NextResponse.json(metrics, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(req: NextRequest, { params }: Context) {
  const { slug } = await params;
  const forwarded = req.headers.get("x-forwarded-for") ?? "";
  const ip = forwarded.split(",")[0]?.trim() || "local";
  const ua = req.headers.get("user-agent") ?? "";
  const visitorHash = createHash("sha256")
    .update(`${ip}:${ua}`)
    .digest("hex")
    .slice(0, 16);

  const metrics = await incrementPostView(slug, visitorHash);
  if (!metrics) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }
  return NextResponse.json(metrics, {
    headers: { "Cache-Control": "no-store" },
  });
}
