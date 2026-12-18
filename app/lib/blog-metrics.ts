import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { posts } from "./posts";

export type PostMetrics = {
  views: number;
  likes: number;
};

type MetricsMap = Record<string, PostMetrics>;

const VALID_SLUGS = new Set(posts.map((p) => p.slug));
const LOCAL_STORE_PATH = path.join(process.cwd(), ".data", "blog-metrics.json");

function isValidSlug(slug: string): boolean {
  return VALID_SLUGS.has(slug);
}

function getUpstashConfig(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.replace(/\/$/, "");
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return { url, token };
}

async function upstashPipeline(
  commands: Array<Array<string | number>>
): Promise<Array<{ result: unknown }>> {
  const cfg = getUpstashConfig();
  if (!cfg) throw new Error("Upstash not configured");

  const res = await fetch(`${cfg.url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(commands),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Upstash error: ${res.status}`);
  }
  return (await res.json()) as Array<{ result: unknown }>;
}

async function readLocalStore(): Promise<MetricsMap> {
  try {
    const raw = await readFile(LOCAL_STORE_PATH, "utf8");
    return JSON.parse(raw) as MetricsMap;
  } catch {
    return {};
  }
}

async function writeLocalStore(data: MetricsMap): Promise<void> {
  try {
    await mkdir(path.dirname(LOCAL_STORE_PATH), { recursive: true });
    await writeFile(LOCAL_STORE_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // Ignore on read-only filesystems when Upstash is not configured yet
  }
}

export async function getAllMetrics(): Promise<MetricsMap> {
  const slugs = posts.map((p) => p.slug);
  const cfg = getUpstashConfig();

  if (cfg) {
    try {
      const cmds: Array<Array<string>> = [];
      for (const slug of slugs) {
        cmds.push(["GET", `blog:views:${slug}`]);
        cmds.push(["GET", `blog:likes:${slug}`]);
      }
      const results = await upstashPipeline(cmds);
      const map: MetricsMap = {};
      slugs.forEach((slug, i) => {
        map[slug] = {
          views: Number(results[i * 2]?.result ?? 0) || 0,
          likes: Number(results[i * 2 + 1]?.result ?? 0) || 0,
        };
      });
      return map;
    } catch {
      // Fallback to zeros if Upstash is temporarily unreachable
    }
  }

  const local = await readLocalStore();
  const map: MetricsMap = {};
  for (const slug of slugs) {
    map[slug] = {
      views: local[slug]?.views ?? 0,
      likes: local[slug]?.likes ?? 0,
    };
  }
  return map;
}

export async function getPostMetrics(slug: string): Promise<PostMetrics | null> {
  if (!isValidSlug(slug)) return null;
  const cfg = getUpstashConfig();

  if (cfg) {
    try {
      const results = await upstashPipeline([
        ["GET", `blog:views:${slug}`],
        ["GET", `blog:likes:${slug}`],
      ]);
      return {
        views: Number(results[0]?.result ?? 0) || 0,
        likes: Number(results[1]?.result ?? 0) || 0,
      };
    } catch {
      return { views: 0, likes: 0 };
    }
  }

  const local = await readLocalStore();
  return {
    views: local[slug]?.views ?? 0,
    likes: local[slug]?.likes ?? 0,
  };
}

export async function incrementPostView(
  slug: string,
  visitorHash?: string
): Promise<PostMetrics | null> {
  if (!isValidSlug(slug)) return null;
  const cfg = getUpstashConfig();

  if (cfg) {
    try {
      // Deduplicate views per visitor hash for 6 hours
      if (visitorHash) {
        const dedupKey = `blog:seen:${slug}:${visitorHash}`;
        const setRes = await upstashPipeline([
          ["SET", dedupKey, "1", "NX", "EX", 21600],
        ]);
        if (setRes[0]?.result !== "OK") {
          return getPostMetrics(slug);
        }
      }
      const results = await upstashPipeline([
        ["INCR", `blog:views:${slug}`],
        ["GET", `blog:likes:${slug}`],
      ]);
      return {
        views: Number(results[0]?.result ?? 0) || 0,
        likes: Number(results[1]?.result ?? 0) || 0,
      };
    } catch {
      return { views: 0, likes: 0 };
    }
  }

  const local = await readLocalStore();
  const current = local[slug] ?? { views: 0, likes: 0 };
  const next = { views: current.views + 1, likes: current.likes };
  local[slug] = next;
  await writeLocalStore(local);
  return next;
}

export async function incrementPostLike(
  slug: string,
  delta: 1 | -1 = 1
): Promise<PostMetrics | null> {
  if (!isValidSlug(slug)) return null;
  const cfg = getUpstashConfig();

  if (cfg) {
    try {
      const results = await upstashPipeline([
        ["GET", `blog:views:${slug}`],
        [delta === 1 ? "INCR" : "DECR", `blog:likes:${slug}`],
      ]);
      const likes = Math.max(0, Number(results[1]?.result ?? 0) || 0);
      return {
        views: Number(results[0]?.result ?? 0) || 0,
        likes,
      };
    } catch {
      return { views: 0, likes: 0 };
    }
  }

  const local = await readLocalStore();
  const current = local[slug] ?? { views: 0, likes: 0 };
  const next = {
    views: current.views,
    likes: Math.max(0, current.likes + delta),
  };
  local[slug] = next;
  await writeLocalStore(local);
  return next;
}
