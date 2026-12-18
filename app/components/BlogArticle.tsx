"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  formatPostDate,
  type BlogLang,
  type BlogPost,
} from "@/app/lib/posts";
import BlogDiagram from "./BlogDiagram";
import BlogShare from "./BlogShare";
import BlogEngagement from "./BlogEngagement";
import BlogComments from "./BlogComments";

const STORAGE_KEY = "blog-lang";

type Props = {
  post: BlogPost;
  prev: BlogPost | null;
  next: BlogPost | null;
};

export default function BlogArticle({ post, prev, next }: Props) {
  const [lang, setLang] = useState<BlogLang>("en");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "my") {
      setLang(saved);
    }
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      if (total <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (window.scrollY / total) * 100)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const switchLang = (nextLang: BlogLang) => {
    setLang(nextLang);
    window.localStorage.setItem(STORAGE_KEY, nextLang);
  };

  const loc = post.content[lang];
  const isMy = lang === "my";

  return (
    <>
      {/* Subtle hairline reading progress bar */}
      <div
        aria-hidden
        className="fixed top-0 left-0 right-0 z-[60] h-[2px] bg-transparent pointer-events-none"
      >
        <div
          className="h-full bg-foreground transition-[width] duration-75"
          style={{ width: `${progress}%` }}
        />
      </div>

      <article className="mx-auto max-w-3xl px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-[13px] text-muted hover:text-foreground transition-colors"
        >
          <span aria-hidden>←</span>
          <span className={isMy ? "font-myanmar" : ""}>
            {isMy ? "ဆောင်းပါးအားလုံးသို့ ပြန်သွားရန်" : "Back to all articles"}
          </span>
        </Link>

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

      <header className="mt-8 pb-10 border-b border-border">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono uppercase tracking-[0.15em] text-muted">
            <span>{post.category}</span>
            <span aria-hidden>·</span>
            <time dateTime={post.date}>{formatPostDate(post.date, "en")}</time>
            <span aria-hidden>·</span>
            <span className={isMy ? "font-myanmar font-sans normal-case tracking-normal" : ""}>
              {loc.readTime}
            </span>
          </div>
          <BlogEngagement slug={post.slug} lang={lang} trackView variant="header" />
        </div>

        <h1
          className={`mt-5 font-medium tracking-tight ${
            isMy
              ? "text-3xl md:text-4xl font-myanmar leading-[1.5]"
              : "text-4xl md:text-5xl leading-[1.08]"
          }`}
        >
          {loc.title}
        </h1>

        <p
          className={`mt-6 text-[17px] text-muted ${
            isMy ? "font-myanmar" : "leading-relaxed text-[18px]"
          }`}
        >
          {loc.excerpt}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-border bg-card px-3 py-1 text-[11px] font-mono uppercase tracking-[0.1em] text-muted"
              >
                {tag}
              </span>
            ))}
          </div>
          <BlogShare slug={post.slug} title={loc.title} lang={lang} compact />
        </div>
      </header>

      {/* Compact section jump list */}
      <nav
        aria-label="Table of contents"
        className="mt-8 rounded-2xl border border-border bg-card/70 px-5 py-4"
      >
        <p
          className={`text-[11px] text-muted mb-2.5 ${
            isMy ? "font-myanmar" : "font-mono uppercase tracking-[0.15em]"
          }`}
        >
          {isMy ? "ဒီဆောင်းပါးထဲမှာ" : "In this article"}
        </p>
        <ol className="space-y-1.5">
          {loc.sections.map((section, idx) => (
            <li key={section.heading}>
              <a
                href={`#section-${idx + 1}`}
                className={`inline-flex items-baseline gap-2.5 text-[13.5px] text-muted hover:text-foreground transition-colors ${
                  isMy ? "font-myanmar" : ""
                }`}
              >
                <span className="font-mono text-[11px] text-muted/60 tabular-nums">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span>{section.heading}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mt-12 space-y-12">
        {loc.sections.map((section, idx) => (
          <section
            key={section.heading}
            id={`section-${idx + 1}`}
            className="scroll-mt-28 space-y-4"
          >
            <div className="flex items-baseline gap-3">
              <span className="text-[11px] font-mono text-muted/70 tabular-nums shrink-0">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <h2
                className={`font-medium tracking-tight ${
                  isMy
                    ? "text-xl md:text-2xl font-myanmar leading-[1.55]"
                    : "text-2xl leading-snug"
                }`}
              >
                {section.heading}
              </h2>
            </div>

            {section.paragraphs.map((paragraph, i) => (
              <p
                key={i}
                className={`text-[16px] text-foreground/85 ${
                  isMy ? "font-myanmar" : "leading-[1.82]"
                }`}
              >
                {paragraph}
              </p>
            ))}

            {section.diagram && (
              <BlogDiagram
                id={section.diagram.id}
                caption={section.diagram.caption}
                lang={lang}
              />
            )}

            {section.bullets && (
              <ul className="pt-2 space-y-3">
                {section.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className={`pl-5 relative text-[15px] text-foreground/85 ${
                      isMy ? "font-myanmar" : "leading-relaxed"
                    }`}
                  >
                    <span
                      aria-hidden
                      className={`absolute left-0 w-1.5 h-1.5 rounded-full bg-foreground/60 ${
                        isMy ? "top-3.5" : "top-2.5"
                      }`}
                    />
                    {bullet}
                  </li>
                ))}
              </ul>
            )}

            {section.table && (
              <div className="my-6 overflow-x-auto rounded-2xl border border-border bg-card">
                <table className="w-full text-left border-collapse text-[13.5px]">
                  <thead>
                    <tr className="border-b border-border bg-background/70">
                      {section.table.headers.map((h) => (
                        <th
                          key={h}
                          className={`px-4 py-3 text-[11px] font-mono uppercase tracking-[0.12em] text-muted font-medium ${
                            isMy ? "font-myanmar normal-case tracking-normal text-[12px]" : ""
                          }`}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {section.table.rows.map((row, rIdx) => (
                      <tr key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`px-4 py-3.5 align-top ${
                              cIdx === 0
                                ? "font-medium text-foreground whitespace-nowrap"
                                : "text-muted"
                            } ${isMy ? "font-myanmar" : "leading-relaxed"}`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {section.callout && (
              <aside className="mt-6 rounded-2xl border border-border bg-card px-5 py-4 text-[14.5px] text-foreground/85">
                <span
                  className={`block mb-1.5 text-[11px] font-mono uppercase tracking-[0.14em] text-foreground ${
                    isMy ? "font-myanmar normal-case tracking-normal text-[12px] font-medium" : ""
                  }`}
                >
                  {section.callout.label}
                </span>
                <p className={isMy ? "font-myanmar text-muted" : "leading-relaxed text-muted"}>
                  {section.callout.body}
                </p>
              </aside>
            )}
          </section>
        ))}
      </div>

      <div className="mt-16 space-y-6">
        <BlogEngagement slug={post.slug} lang={lang} variant="footer" />
        <div className="pt-2">
          <BlogShare slug={post.slug} title={loc.title} lang={lang} />
        </div>
      </div>

      <BlogComments lang={lang} />

      <nav
        aria-label="Adjacent articles"
        className="mt-10 pt-8 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
      >
        {prev ? (
          <Link
            href={`/blog/${prev.slug}`}
            className="group flex flex-col gap-1 max-w-xs"
          >
            <span className="text-[11px] font-mono uppercase tracking-[0.15em] text-muted">
              ← Previous
            </span>
            <span
              className={`text-[15px] font-medium group-hover:underline underline-offset-4 ${
                isMy ? "font-myanmar" : ""
              }`}
            >
              {prev.content[lang].title}
            </span>
          </Link>
        ) : (
          <span />
        )}

        {next ? (
          <Link
            href={`/blog/${next.slug}`}
            className="group flex flex-col gap-1 sm:items-end max-w-xs sm:text-right"
          >
            <span className="text-[11px] font-mono uppercase tracking-[0.15em] text-muted">
              Next →
            </span>
            <span
              className={`text-[15px] font-medium group-hover:underline underline-offset-4 ${
                isMy ? "font-myanmar" : ""
              }`}
            >
              {next.content[lang].title}
            </span>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </article>
    </>
  );
}
