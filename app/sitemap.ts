import type { MetadataRoute } from "next";
import { site } from "./lib/site";
import { projects } from "./lib/data";
import { posts } from "./lib/posts";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const routes: Array<{ path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }> = [
    { path: "/", priority: 1, changeFrequency: "monthly" },
    { path: "/work", priority: 0.9, changeFrequency: "monthly" },
    { path: "/blog", priority: 0.85, changeFrequency: "weekly" },
    { path: "/about", priority: 0.8, changeFrequency: "monthly" },
    { path: "/cv", priority: 0.8, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.7, changeFrequency: "yearly" },
    ...projects.map((p) => ({
      path: `/work/${p.slug}`,
      priority: p.caseStudy ? 0.85 : 0.65,
      changeFrequency: "monthly" as const,
    })),
    ...posts.map((post) => ({
      path: `/blog/${post.slug}`,
      priority: 0.75,
      changeFrequency: "monthly" as const,
    })),
  ];

  return routes.map(({ path, priority, changeFrequency }) => ({
    url: `${site.url}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  }));
}
