import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import ArchitectureVisual3D from "@/app/components/ArchitectureVisual3D";
import { projects } from "@/app/lib/data";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return { title: "Project not found" };

  return {
    title: project.title,
    description: project.blurb,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      title: `${project.title} — Naing Aung Zaw`,
      description: project.blurb,
      url: `/work/${project.slug}`,
      type: "article",
      ...(project.cover ? { images: [{ url: project.cover }] } : {}),
    },
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();

  const project = projects[index];
  const prev = index > 0 ? projects[index - 1] : null;
  const next = index < projects.length - 1 ? projects[index + 1] : null;

  return (
    <>
      <Navbar />
      <main className="flex-1 pt-36 pb-28 md:pt-44 md:pb-36">
        <article className="mx-auto max-w-4xl px-6">
          <Link
            href="/work"
            className="inline-flex items-center gap-2 text-[13px] text-muted hover:text-foreground transition-colors"
          >
            <span aria-hidden>←</span>
            Back to all work
          </Link>

          <header className="mt-8">
            <p className="text-[12px] uppercase tracking-[0.15em] text-muted">
              {project.company} · {project.role} · {project.year}
            </p>
            <h1 className="mt-4 text-4xl md:text-6xl leading-[1.05] tracking-tight font-medium">
              {project.title}
            </h1>
            <p className="mt-6 text-[18px] text-muted leading-relaxed max-w-2xl">
              {project.blurb}
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-border bg-card px-3 py-1 text-[12px] text-muted"
                >
                  {tag}
                </span>
              ))}
            </div>

            {project.link && (
              <div className="mt-6">
                <a
                  href={project.link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-foreground text-background px-5 py-2.5 text-[13px] font-medium hover:opacity-90 transition-opacity"
                >
                  View repository
                  <span aria-hidden>↗</span>
                </a>
              </div>
            )}
          </header>

          {project.cover && (
            <div className="mt-12 relative aspect-[16/9] rounded-2xl overflow-hidden border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.03),0_18px_48px_-20px_rgba(0,0,0,0.16)]">
              <Image
                src={project.cover}
                alt={project.title}
                fill
                priority
                sizes="(max-width: 896px) 100vw, 896px"
                className="object-cover"
              />
            </div>
          )}

          {project.caseStudy && (
            <section className="mt-16 space-y-14">
              <div>
                <p className="text-[12px] uppercase tracking-[0.15em] text-muted mb-3">
                  Overview
                </p>
                <p className="text-[16px] leading-relaxed text-foreground/85">
                  {project.caseStudy.overview}
                </p>
              </div>

              <div>
                <p className="text-[12px] font-mono uppercase tracking-[0.15em] text-muted mb-5">
                  Architecture &amp; Engineering Decisions
                </p>
                <div className="mb-6">
                  <ArchitectureVisual3D slug={project.slug} />
                </div>
                <div className="grid sm:grid-cols-2 gap-5">
                  {project.caseStudy.architecture.map((item) => (
                    <div
                      key={item.title}
                      className="rounded-2xl border border-border bg-card p-6"
                    >
                      <h2 className="text-[15px] font-medium tracking-tight text-foreground">
                        {item.title}
                      </h2>
                      <p className="mt-2.5 text-[14px] leading-relaxed text-muted">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[12px] uppercase tracking-[0.15em] text-muted mb-4">
                  Outcomes
                </p>
                <ul className="space-y-2.5 border-t border-border pt-5">
                  {project.caseStudy.outcomes.map((o) => (
                    <li
                      key={o}
                      className="pl-5 relative text-[15px] leading-relaxed text-foreground/85"
                    >
                      <span
                        aria-hidden
                        className="absolute left-0 top-2.5 w-1.5 h-1.5 rounded-full bg-foreground"
                      />
                      {o}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {project.highlights.length > 0 && (
            <section className="mt-16">
              <p className="text-[12px] uppercase tracking-[0.15em] text-muted mb-4">
                Key Highlights
              </p>
              <ul className="space-y-3 border-t border-border pt-5">
                {project.highlights.map((h) => (
                  <li
                    key={h}
                    className="pl-5 relative text-[15px] leading-relaxed text-muted"
                  >
                    <span
                      aria-hidden
                      className="absolute left-0 top-2.5 w-1.5 h-1.5 rounded-full bg-foreground/40"
                    />
                    {h}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <nav
            aria-label="Adjacent projects"
            className="mt-20 pt-8 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
          >
            {prev ? (
              <Link
                href={`/work/${prev.slug}`}
                className="group flex flex-col gap-1"
              >
                <span className="text-[11px] uppercase tracking-[0.15em] text-muted">
                  ← Previous
                </span>
                <span className="text-[15px] font-medium group-hover:underline underline-offset-4">
                  {prev.title.split(" —")[0]}
                </span>
              </Link>
            ) : (
              <span />
            )}

            {next ? (
              <Link
                href={`/work/${next.slug}`}
                className="group flex flex-col gap-1 sm:items-end"
              >
                <span className="text-[11px] uppercase tracking-[0.15em] text-muted">
                  Next →
                </span>
                <span className="text-[15px] font-medium group-hover:underline underline-offset-4">
                  {next.title.split(" —")[0]}
                </span>
              </Link>
            ) : (
              <span />
            )}
          </nav>
        </article>
      </main>
      <Footer />
    </>
  );
}
