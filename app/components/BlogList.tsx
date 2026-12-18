"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  posts,
  formatPostDate,
  type BlogLang,
  type BlogPost,
} from "@/app/lib/posts";
import SplitReveal from "./SplitReveal";

type CategoryFilter = "All" | BlogPost["category"];

const categories: CategoryFilter[] = [
  "All",
  "System Design",
  "Backend",
  "Frontend",
  "Architecture",
];

const STORAGE_KEY = "blog-lang";

export default function BlogList() {
  const [active, setActive] = useState<CategoryFilter>("All");
  const [query, setQuery] = useState("");
  const [lang, setLang] = useState<BlogLang>("en");
  const [metrics, setMetrics] = useState<
    Record<string, { views: number; likes: number }>
  >({});

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "my") {
      setLang(saved);
    }

    fetch("/api/blog/metrics", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setMetrics(data);
      })
      .catch(() => {});
  }, []);

  const switchLang = (next: BlogLang) => {
    setLang(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  };

  const normalized = query.trim().toLowerCase();
  const filtered = posts.filter((p) => {
    const matchesCat = active === "All" || p.category === active;
    if (!matchesCat) return false;
    if (!normalized) return true;
    const haystack = [
      p.content.en.title,
      p.content.en.excerpt,
      p.content.my.title,
      p.content.my.excerpt,
      p.category,
      ...p.tags,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalized);
  });

  const visibleCategories = categories.filter(
    (c) => c === "All" || posts.some((p) => p.category === c)
  );

  const isMy = lang === "my";

  return (
    <section className="pt-40 pb-28 md:pt-52 md:pb-36">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-muted">
              Writing · EN / မြန်မာ
            </p>

            <div
              role="group"
              aria-label="Article language"
              className="inline-flex items-center rounded-full border border-border bg-card p-0.5 text-[12px]"
            >
              <button
                type="button"
                onClick={() => switchLang("en")}
                className={`rounded-full px-3.5 py-1 font-medium transition-colors cursor-pointer ${
                  lang === "en"
                    ? "bg-foreground text-background"
                    : "text-muted hover:text-foreground"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => switchLang("my")}
                className={`rounded-full px-3.5 py-1 font-myanmar font-medium transition-colors cursor-pointer ${
                  lang === "my"
                    ? "bg-foreground text-background"
                    : "text-muted hover:text-foreground"
                }`}
              >
                မြန်မာ
              </button>
            </div>
          </div>

          {isMy ? (
            <h1 className="max-w-3xl text-4xl md:text-5xl font-myanmar font-medium tracking-tight leading-[1.45]">
              System Design၊ Backend Architecture နဲ့ Production အတွေ့အကြုံမှတ်စုများ
            </h1>
          ) : (
            <SplitReveal
              as="h1"
              splitBy="lines"
              delay={0.08}
              duration={1}
              stagger={0.09}
              className="max-w-3xl text-5xl md:text-6xl leading-[1.05] tracking-tight font-medium"
            >
              Notes on{" "}
              <span className="font-display italic text-muted">system design</span>
              , backend, and shipping.
            </SplitReveal>
          )}

          <p
            className={`mt-6 max-w-xl text-[16px] text-muted ${
              isMy ? "font-myanmar" : "leading-relaxed text-[17px]"
            }`}
          >
            {isMy
              ? "Multi-tenant SaaS၊ Payment စနစ်တွေနဲ့ Full-stack product တွေကို လက်တွေ့ production မှာ တည်ဆောက်ရင်း ရလာတဲ့ architecture သင်ခန်းစာတွေကို အသေးစိတ် မျှဝေထားပါတယ်။"
              : "Deep-dive engineering notes on multi-tenant architecture, payment state machines, and pragmatic frontend systems — written from real production tradeoffs."}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Filter articles by category"
              className="flex flex-wrap gap-2"
            >
              {visibleCategories.map((cat) => {
                const count =
                  cat === "All"
                    ? posts.length
                    : posts.filter((p) => p.category === cat).length;
                const isActive = active === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActive(cat)}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium transition-colors cursor-pointer ${
                      isActive
                        ? "bg-foreground text-background"
                        : "border border-border bg-card text-muted hover:text-foreground hover:border-foreground/30"
                    }`}
                  >
                    <span>{cat}</span>
                    <span
                      className={`text-[11px] tabular-nums ${
                        isActive ? "text-background/70" : "text-muted/70"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={isMy ? "ဆောင်းပါး ရှာဖွေရန်..." : "Search articles..."}
                aria-label="Search articles"
                className={`w-full sm:w-56 rounded-full border border-border bg-card px-4 py-2 text-[13px] text-foreground placeholder:text-muted/70 focus:outline-none focus:border-foreground/40 transition-colors ${
                  isMy ? "font-myanmar" : ""
                }`}
              />
              <a
                href="/rss.xml"
                className="shrink-0 inline-flex items-center rounded-full border border-border bg-card px-3.5 py-2 text-[11px] font-mono uppercase tracking-[0.12em] text-muted hover:text-foreground hover:border-foreground/30 transition-colors"
                title="RSS Feed"
              >
                RSS
              </a>
            </div>
          </div>
        </motion.div>

        <div className="mt-16 border-t border-border divide-y divide-border">
          {filtered.length === 0 && (
            <div className="py-16 text-center text-[14px] text-muted">
              <p className={isMy ? "font-myanmar" : ""}>
                {isMy
                  ? "ရှာဖွေထားသော စကားလုံးနှင့် ကိုက်ညီသည့် ဆောင်းပါး မတွေ့ပါ။"
                  : "No articles match your search."}
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setActive("All");
                }}
                className="mt-3 text-[13px] text-foreground underline underline-offset-4 cursor-pointer"
              >
                {isMy ? "ပြန်လည်ပြသရန်" : "Reset filters"}
              </button>
            </div>
          )}
          {filtered.map((post, idx) => {
            const loc = post.content[lang];
            return (
              <article key={post.slug} className="group py-10">
                <Link
                  href={`/blog/${post.slug}`}
                  className="grid md:grid-cols-12 gap-4 md:gap-8 items-start"
                >
                  <div className="md:col-span-3 flex flex-row md:flex-col items-center md:items-start gap-3 md:gap-1.5 text-[12px] font-mono text-muted">
                    <span className="tabular-nums text-foreground/50">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <time dateTime={post.date}>
                      {formatPostDate(post.date, "en")}
                    </time>
                    <span className={isMy ? "font-myanmar font-sans" : ""}>
                      {loc.readTime}
                    </span>
                    {metrics[post.slug] && (
                      <span className="tabular-nums text-muted/80">
                        {metrics[post.slug].views.toLocaleString()} views ·{" "}
                        {metrics[post.slug].likes.toLocaleString()} likes
                      </span>
                    )}
                  </div>

                  <div className="md:col-span-9">
                    <div className="flex items-start justify-between gap-4">
                      <h2
                        className={`text-2xl md:text-3xl font-medium tracking-tight group-hover:text-foreground/75 transition-colors ${
                          isMy ? "font-myanmar leading-[1.55]" : "leading-snug"
                        }`}
                      >
                        {loc.title}
                      </h2>
                      <span
                        aria-hidden
                        className="shrink-0 mt-1.5 text-muted group-hover:text-foreground group-hover:translate-x-1 transition-all"
                      >
                        →
                      </span>
                    </div>

                    <p
                      className={`mt-3 text-[15px] text-muted max-w-2xl ${
                        isMy ? "font-myanmar" : "leading-relaxed"
                      }`}
                    >
                      {loc.excerpt}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-border bg-card px-2.5 py-0.5 text-[11px] font-mono uppercase tracking-[0.1em] text-foreground/75">
                        {post.category}
                      </span>
                      <span className="rounded-full border border-border px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-[0.1em] text-muted">
                        Diagram
                      </span>
                      {post.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[11px] font-mono uppercase tracking-[0.1em] text-muted/80 px-1.5"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
