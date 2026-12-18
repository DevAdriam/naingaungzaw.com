"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { contact, projects } from "@/app/lib/data";
import { posts } from "@/app/lib/posts";

type CommandItem = {
  id: string;
  group: "Pages" | "Projects" | "Articles" | "Actions";
  label: string;
  subtitle?: string;
  keywords?: string;
  onSelect: () => void;
};

export default function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const close = () => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    const onOpenEvent = () => setOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("open-command-palette", onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("open-command-palette", onOpenEvent);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => {
      document.body.style.overflow = "";
      window.clearTimeout(id);
    };
  }, [open]);

  const items = useMemo<CommandItem[]>(() => {
    const navigate = (href: string) => {
      close();
      router.push(href);
    };

    const pageItems: CommandItem[] = [
      { id: "p-home", group: "Pages", label: "Home", subtitle: "/", onSelect: () => navigate("/") },
      { id: "p-work", group: "Pages", label: "Work", subtitle: "Selected systems & case studies", onSelect: () => navigate("/work") },
      { id: "p-blog", group: "Pages", label: "Blog", subtitle: "Engineering notes (EN / MM)", onSelect: () => navigate("/blog") },
      { id: "p-about", group: "Pages", label: "About", subtitle: "Background & experience", onSelect: () => navigate("/about") },
      { id: "p-cv", group: "Pages", label: "Resume / CV", subtitle: "Printable online CV", onSelect: () => navigate("/cv") },
      { id: "p-contact", group: "Pages", label: "Contact", subtitle: "Get in touch", onSelect: () => navigate("/contact") },
    ];

    const projectItems: CommandItem[] = projects.map((p) => ({
      id: `proj-${p.slug}`,
      group: "Projects",
      label: p.title,
      subtitle: `${p.company} · ${p.year}`,
      keywords: p.tags.join(" "),
      onSelect: () => navigate(`/work/${p.slug}`),
    }));

    const postItems: CommandItem[] = posts.map((post) => ({
      id: `post-${post.slug}`,
      group: "Articles",
      label: post.content.en.title,
      subtitle: `${post.category} · ${post.content.en.readTime}`,
      keywords: `${post.tags.join(" ")} ${post.content.my.title}`,
      onSelect: () => navigate(`/blog/${post.slug}`),
    }));

    const actionItems: CommandItem[] = [
      {
        id: "act-email",
        group: "Actions",
        label: copiedEmail ? "Email copied to clipboard" : `Copy email (${contact.email})`,
        subtitle: "Clipboard",
        onSelect: async () => {
          try {
            await navigator.clipboard.writeText(contact.email);
            setCopiedEmail(true);
            window.setTimeout(() => {
              setCopiedEmail(false);
              close();
            }, 900);
          } catch {
            close();
          }
        },
      },
      {
        id: "act-cv",
        group: "Actions",
        label: "Download CV (PDF)",
        subtitle: "/naing-aung-zaw-cv.pdf",
        onSelect: () => {
          close();
          window.open("/naing-aung-zaw-cv.pdf", "_blank", "noopener,noreferrer");
        },
      },
      {
        id: "act-github",
        group: "Actions",
        label: "Open GitHub",
        subtitle: contact.github,
        onSelect: () => {
          close();
          window.open(contact.github, "_blank", "noopener,noreferrer");
        },
      },
      {
        id: "act-rss",
        group: "Actions",
        label: "Open RSS Feed",
        subtitle: "/rss.xml",
        onSelect: () => {
          close();
          window.open("/rss.xml", "_blank", "noopener,noreferrer");
        },
      },
    ];

    return [...pageItems, ...actionItems, ...postItems, ...projectItems];
  }, [router, copiedEmail]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      `${item.label} ${item.subtitle ?? ""} ${item.keywords ?? ""} ${item.group}`
        .toLowerCase()
        .includes(q)
    );
  }, [items, query]);

  const clampedIndex = filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : 0;

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="fixed inset-0 z-[120] flex items-start justify-center pt-[14vh] px-4 bg-black/40 backdrop-blur-[2px]"
      onClick={close}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-border bg-card shadow-[0_24px_80px_-20px_rgba(0,0,0,0.3)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border">
          <span className="text-[12px] font-mono text-muted">⌘K</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActiveIndex((i) =>
                  filtered.length > 0 ? (i + 1) % filtered.length : 0
                );
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActiveIndex((i) =>
                  filtered.length > 0
                    ? (i - 1 + filtered.length) % filtered.length
                    : 0
                );
              } else if (e.key === "Enter" && filtered[clampedIndex]) {
                e.preventDefault();
                filtered[clampedIndex].onSelect();
              }
            }}
            placeholder="Jump to a page, project, article, or action..."
            className="flex-1 bg-transparent text-[14px] text-foreground placeholder:text-muted/70 focus:outline-none"
          />
          <button
            type="button"
            onClick={close}
            className="rounded-md border border-border px-1.5 py-0.5 text-[10px] font-mono text-muted hover:text-foreground cursor-pointer"
          >
            ESC
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="py-10 text-center text-[13px] text-muted">
              No matching commands.
            </p>
          ) : (
            <ul role="listbox" className="space-y-0.5">
              {filtered.map((item, idx) => {
                const isSelected = idx === clampedIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={item.onSelect}
                      className={`w-full flex items-center justify-between gap-4 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-foreground text-background"
                          : "text-foreground hover:bg-background"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-medium truncate">
                          {item.label}
                        </div>
                        {item.subtitle && (
                          <div
                            className={`text-[11.5px] truncate ${
                              isSelected ? "text-background/70" : "text-muted"
                            }`}
                          >
                            {item.subtitle}
                          </div>
                        )}
                      </div>
                      <span
                        className={`shrink-0 text-[10px] font-mono uppercase tracking-[0.12em] ${
                          isSelected ? "text-background/70" : "text-muted/70"
                        }`}
                      >
                        {item.group}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between px-4 py-2.5 border-t border-border bg-background/60 text-[11px] font-mono text-muted">
          <span>↑↓ Navigate · ↵ Open</span>
          <span>naingaungzaw.com</span>
        </div>
      </div>
    </div>
  );
}
