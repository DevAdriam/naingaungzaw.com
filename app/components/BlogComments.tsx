"use client";

import { useEffect, useRef } from "react";
import type { BlogLang } from "@/app/lib/posts";
import { contact } from "@/app/lib/data";

type Props = {
  lang: BlogLang;
};

const REPO = process.env.NEXT_PUBLIC_GISCUS_REPO;
const REPO_ID = process.env.NEXT_PUBLIC_GISCUS_REPO_ID;
const CATEGORY = process.env.NEXT_PUBLIC_GISCUS_CATEGORY || "General";
const CATEGORY_ID = process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID;

export default function BlogComments({ lang }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const configured = Boolean(REPO && REPO_ID && CATEGORY_ID);
  const isMy = lang === "my";

  useEffect(() => {
    if (!configured || !containerRef.current) return;
    const container = containerRef.current;
    container.innerHTML = "";

    const script = document.createElement("script");
    script.src = "https://giscus.app/client.js";
    script.async = true;
    script.crossOrigin = "anonymous";
    script.setAttribute("data-repo", REPO!);
    script.setAttribute("data-repo-id", REPO_ID!);
    script.setAttribute("data-category", CATEGORY);
    script.setAttribute("data-category-id", CATEGORY_ID!);
    script.setAttribute("data-mapping", "pathname");
    script.setAttribute("data-strict", "0");
    script.setAttribute("data-reactions-enabled", "1");
    script.setAttribute("data-emit-metadata", "0");
    script.setAttribute("data-input-position", "top");
    script.setAttribute("data-theme", "noborder_light");
    script.setAttribute("data-lang", "en");
    script.setAttribute("data-loading", "lazy");
    container.appendChild(script);
  }, [configured]);

  return (
    <section
      aria-label="Comments"
      className="mt-12 pt-10 border-t border-border"
    >
      <div className="mb-6">
        <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-muted">
          Discussion
        </p>
        <h2
          className={`mt-2 text-2xl font-medium tracking-tight ${
            isMy ? "font-myanmar" : ""
          }`}
        >
          {isMy ? "မှတ်ချက်နှင့် ဆွေးနွေးမှုများ" : "Comments & Discussion"}
        </h2>
      </div>

      {configured ? (
        <div ref={containerRef} className="min-h-[180px]" />
      ) : (
        <div className="rounded-2xl border border-border bg-card p-6 text-[14px] text-muted">
          <p className={isMy ? "font-myanmar" : "leading-relaxed"}>
            {isMy
              ? "GitHub Discussions (Giscus) ကို ချိတ်ဆက်ပြီးတာနဲ့ ဒီနေရာမှာ တိုက်ရိုက် မှတ်ချက်ပေး ဆွေးနွေးနိုင်ပါတယ်။ လောလောဆယ် အကြံပြုချက်ရှိရင် GitHub ဒါမှမဟုတ် Email ကနေ ဆက်သွယ်နိုင်ပါတယ်။"
              : "Comments are powered by Giscus (GitHub Discussions). Set NEXT_PUBLIC_GISCUS_REPO, NEXT_PUBLIC_GISCUS_REPO_ID, and NEXT_PUBLIC_GISCUS_CATEGORY_ID in your environment to enable inline comments here."}
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-[13px]">
            <a
              href={contact.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-1.5 font-medium text-foreground hover:bg-foreground hover:text-background transition-colors"
            >
              GitHub ↗
            </a>
            <a
              href={`mailto:${contact.email}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-1.5 font-medium text-foreground hover:bg-foreground hover:text-background transition-colors"
            >
              Email →
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
