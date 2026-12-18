import type { Locale } from "./locales.mjs";
export const BLOG_DIR: string;
export interface BlogEntryRef {
  slug: string;
  locale: Locale;
  translationOf?: string | undefined;
  draft: boolean;
  publishDate?: string | undefined;
  updatedDate?: string | undefined;
}
export function parseFrontmatter(
  raw: string,
): Omit<BlogEntryRef, "slug" | "locale"> & { slug?: string | undefined };
export function readBlogEntries(dir?: string): BlogEntryRef[];
