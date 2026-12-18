import Link from "next/link";
import { posts, formatPostDate } from "@/app/lib/posts";

const latest = posts.slice(0, 3);

export default function LatestWriting() {
  return (
    <section className="py-24 md:py-32 border-t border-border">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-muted mb-4">
              04 / Writing
            </p>
            <h2 className="max-w-2xl text-4xl md:text-5xl leading-[1.05] tracking-tight font-medium">
              Notes from{" "}
              <span className="font-display italic text-muted">production</span>
              .
            </h2>
          </div>
          <Link
            href="/blog"
            className="hidden md:inline-flex text-[14px] text-muted hover:text-foreground transition-colors"
          >
            Read all {posts.length} articles →
          </Link>
        </div>

        <div className="border-t border-border divide-y divide-border">
          {latest.map((post, idx) => {
            const loc = post.content.en;
            return (
              <article key={post.slug} className="group py-7">
                <Link
                  href={`/blog/${post.slug}`}
                  className="grid md:grid-cols-12 gap-3 md:gap-6 items-baseline"
                >
                  <div className="md:col-span-3 flex items-center gap-3 text-[12px] font-mono text-muted">
                    <span className="tabular-nums text-foreground/45">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <time dateTime={post.date}>
                      {formatPostDate(post.date, "en")}
                    </time>
                  </div>

                  <div className="md:col-span-7">
                    <h3 className="text-xl md:text-2xl font-medium tracking-tight leading-snug group-hover:text-foreground/75 transition-colors">
                      {loc.title}
                    </h3>
                    <p className="mt-2 text-[14px] text-muted leading-relaxed line-clamp-2">
                      {loc.excerpt}
                    </p>
                  </div>

                  <div className="md:col-span-2 flex items-center md:justify-end gap-2 text-[11px] font-mono uppercase tracking-[0.12em] text-muted">
                    <span>EN / MM</span>
                    <span
                      aria-hidden
                      className="text-sm group-hover:text-foreground group-hover:translate-x-0.5 transition-all"
                    >
                      →
                    </span>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>

        <div className="mt-8 md:hidden">
          <Link
            href="/blog"
            className="inline-flex text-[14px] text-muted hover:text-foreground transition-colors"
          >
            Read all {posts.length} articles →
          </Link>
        </div>
      </div>
    </section>
  );
}
