import { postsPart1 } from "./posts/part1";
import { postsPart2 } from "./posts/part2";
import { postsPart3 } from "./posts/part3";
import { postsPart4 } from "./posts/part4";
import { postsPart5 } from "./posts/part5";
import type { BlogLang, BlogPost } from "./posts/types";

export type {
  BlogLang,
  BlogPost,
  BlogSection,
  BlogTable,
  LocalizedPostContent,
} from "./posts/types";

export const posts: BlogPost[] = [
  ...postsPart5,
  ...postsPart1,
  ...postsPart2,
  ...postsPart3,
  ...postsPart4,
];

export function formatPostDate(iso: string, lang: BlogLang = "en"): string {
  const [year, month, day] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat(lang === "my" ? "my-MM" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(year, month - 1, day));
}
