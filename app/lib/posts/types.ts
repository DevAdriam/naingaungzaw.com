import type { DiagramId } from "@/app/components/BlogDiagram";

export type BlogLang = "en" | "my";

export type BlogTable = {
  headers: string[];
  rows: string[][];
};

export type BlogSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  callout?: {
    label: string;
    body: string;
  };
  table?: BlogTable;
  diagram?: {
    id: DiagramId;
    caption: string;
  };
};

export type LocalizedPostContent = {
  title: string;
  excerpt: string;
  readTime: string;
  sections: BlogSection[];
};

export type BlogPost = {
  slug: string;
  date: string;
  category: "System Design" | "Backend" | "Frontend" | "Architecture";
  tags: string[];
  content: Record<BlogLang, LocalizedPostContent>;
};
