"use client";

import { useEffect, useState } from "react";
import type { BlogLang } from "@/app/lib/posts";
import { site } from "@/app/lib/site";

type Props = {
  slug: string;
  title: string;
  lang: BlogLang;
  compact?: boolean;
};

export default function BlogShare({
  slug,
  title,
  lang,
  compact = false,
}: Props) {
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [shareUrl, setShareUrl] = useState(`${site.url}/blog/${slug}`);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setShareUrl(window.location.href);
    setCanNativeShare(typeof navigator.share === "function");
  }, [slug]);

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(title);
  const isMy = lang === "my";

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard is blocked
    }
  };

  const nativeShare = async () => {
    if (!navigator.share) return;
    try {
      await navigator.share({ title, url: shareUrl });
    } catch {
      // User cancelled share sheet
    }
  };

  const btnClass =
    "inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[12px] font-medium text-muted hover:text-foreground hover:border-foreground/30 transition-colors cursor-pointer";

  return (
    <div
      className={`flex flex-wrap items-center gap-2 ${
        compact ? "" : "justify-between"
      }`}
    >
      {!compact && (
        <span
          className={`text-[12px] text-muted ${
            isMy ? "font-myanmar" : "font-mono uppercase tracking-[0.14em]"
          }`}
        >
          {isMy ? "ဒီဆောင်းပါးကို မျှဝေရန်" : "Share this article"}
        </span>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={copyLink} className={btnClass}>
          <span>{copied ? "✓" : "⎘"}</span>
          <span className={isMy ? "font-myanmar" : ""}>
            {copied
              ? isMy
                ? "ကူးပြီးပါပြီ"
                : "Copied"
              : isMy
              ? "Link ကူးရန်"
              : "Copy link"}
          </span>
        </button>

        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
          target="_blank"
          rel="noreferrer"
          className={btnClass}
          aria-label="Share on Facebook"
        >
          Facebook
        </a>

        <a
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
          target="_blank"
          rel="noreferrer"
          className={btnClass}
          aria-label="Share on LinkedIn"
        >
          LinkedIn
        </a>

        <a
          href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
          target="_blank"
          rel="noreferrer"
          className={btnClass}
          aria-label="Share on X"
        >
          X
        </a>

        {canNativeShare && (
          <button type="button" onClick={nativeShare} className={btnClass}>
            <span>↗</span>
            <span>{isMy ? "Share" : "More"}</span>
          </button>
        )}
      </div>
    </div>
  );
}
