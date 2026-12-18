import { NextResponse, type NextRequest } from "next/server";
import { incrementPostLike } from "@/app/lib/blog-metrics";

type Context = {
  params: Promise<{ slug: string }>;
};

export async function POST(req: NextRequest, { params }: Context) {
  const { slug } = await params;
  let delta: 1 | -1 = 1;
  try {
    const body = (await req.json()) as { action?: string };
    if (body.action === "unlike") delta = -1;
  } catch {
    // Default to like (+1)
  }

  const metrics = await incrementPostLike(slug, delta);
  if (!metrics) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }
  return NextResponse.json(metrics, {
    headers: { "Cache-Control": "no-store" },
  });
}
