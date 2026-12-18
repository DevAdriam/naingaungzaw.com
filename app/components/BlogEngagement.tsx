"use client";

import { useEffect, useState } from "react";
import type { BlogLang } from "@/app/lib/posts";

type Props = {
  slug: string;
  lang: BlogLang;
  trackView?: boolean;
  variant?: "header" | "footer";
};

type MetricsState = {
  views: number | null;
  likes: number | null;
};

export default function BlogEngagement({
  slug,
  lang,
  trackView = false,
  variant = "header",
}: Props) {
  const [metrics, setMetrics] = useState<MetricsState>({
    views: null,
    likes: null,
  });
  const [liked, setLiked] = useState(false);
  const [pending, setPending] = useState(false);

  const likeStorageKey = `blog-liked:${slug}`;
  const viewSessionKey = `blog-viewed:${slug}`;

  useEffect(() => {
    setLiked(window.localStorage.getItem(likeStorageKey) === "1");

    const onSync = (e: Event) => {
      const detail = (e as CustomEvent<{ slug: string; views: number; likes: number; liked?: boolean }>).detail;
      if (!detail || detail.slug !== slug) return;
      setMetrics({ views: detail.views, likes: detail.likes });
      if (typeof detail.liked === "boolean") setLiked(detail.liked);
    };
    window.addEventListener("blog-metrics-sync", onSync);
    return () => window.removeEventListener("blog-metrics-sync", onSync);
  }, [slug, likeStorageKey]);

  useEffect(() => {
    let active = true;

    async function load() {
      const alreadyViewed = window.sessionStorage.getItem(viewSessionKey) === "1";
      const shouldIncrement = trackView && !alreadyViewed;

      try {
        const res = await fetch(`/api/blog/${slug}/view`, {
          method: shouldIncrement ? "POST" : "GET",
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as { views: number; likes: number };
        if (!active) return;
        if (shouldIncrement) {
          window.sessionStorage.setItem(viewSessionKey, "1");
        }
        setMetrics(data);
        window.dispatchEvent(
          new CustomEvent("blog-metrics-sync", {
            detail: { slug, views: data.views, likes: data.likes },
          })
        );
      } catch {
        // Silently ignore if offline
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [slug, trackView, viewSessionKey]);

  const toggleLike = async () => {
    if (pending) return;
    const nextLiked = !liked;
    const optimisticLikes = Math.max(0, (metrics.likes ?? 0) + (nextLiked ? 1 : -1));
    setLiked(nextLiked);
    setMetrics((prev) => ({ ...prev, likes: optimisticLikes }));
    window.localStorage.setItem(likeStorageKey, nextLiked ? "1" : "0");
    setPending(true);

    try {
      const res = await fetch(`/api/blog/${slug}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: nextLiked ? "like" : "unlike" }),
      });
      if (res.ok) {
        const data = (await res.json()) as { views: number; likes: number };
        setMetrics(data);
        window.dispatchEvent(
          new CustomEvent("blog-metrics-sync", {
            detail: {
              slug,
              views: data.views,
              likes: data.likes,
              liked: nextLiked,
            },
          })
        );
      }
    } finally {
      setPending(false);
    }
  };

  const isMy = lang === "my";

  if (variant === "header") {
    return (
      <div className="inline-flex items-center gap-3 text-[11px] font-mono text-muted">
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <svg
            viewBox="0 0 16 16"
            className="w-3.5 h-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            aria-hidden
          >
            <path d="M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8s-2.5 4.5-6.5 4.5S1.5 8 1.5 8Z" />
            <circle cx="8" cy="8" r="1.8" />
          </svg>
          <span>{metrics.views === null ? "—" : metrics.views.toLocaleString()}</span>
        </span>

        <button
          type="button"
          onClick={toggleLike}
          aria-pressed={liked}
          aria-label={liked ? "Unlike article" : "Like article"}
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 transition-colors cursor-pointer tabular-nums ${
            liked
              ? "border-foreground bg-foreground text-background"
              : "border-border bg-card text-muted hover:text-foreground hover:border-foreground/30"
          }`}
        >
          <svg
            viewBox="0 0 16 16"
            className="w-3 h-3"
            fill={liked ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden
          >
            <path d="M8 13.7 2.4 8.3a3.6 3.6 0 0 1 5.1-5.1L8 3.7l.5-.5a3.6 3.6 0 1 1 5.1 5.1L8 13.7Z" />
          </svg>
          <span>{metrics.likes === null ? "—" : metrics.likes.toLocaleString()}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card px-5 py-4">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={toggleLike}
          aria-pressed={liked}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium transition-colors cursor-pointer ${
            liked
              ? "bg-foreground text-background"
              : "border border-border bg-background text-foreground hover:bg-foreground hover:text-background"
          }`}
        >
          <svg
            viewBox="0 0 16 16"
            className="w-3.5 h-3.5"
            fill={liked ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden
          >
            <path d="M8 13.7 2.4 8.3a3.6 3.6 0 0 1 5.1-5.1L8 3.7l.5-.5a3.6 3.6 0 1 1 5.1 5.1L8 13.7Z" />
          </svg>
          <span className={isMy ? "font-myanmar" : ""}>
            {liked
              ? isMy
                ? "သဘောကျပြီးပါပြီ"
                : "Helpful"
              : isMy
              ? "အသုံးဝင်တယ်"
              : "Mark helpful"}
          </span>
          <span className="font-mono text-[12px] tabular-nums opacity-75">
            {metrics.likes === null ? "—" : metrics.likes.toLocaleString()}
          </span>
        </button>
      </div>

      <div className="text-[12px] font-mono text-muted tabular-nums">
        {metrics.views === null
          ? "—"
          : `${metrics.views.toLocaleString()} ${
              metrics.views === 1 ? "view" : "views"
            }`}
      </div>
    </div>
  );
}
