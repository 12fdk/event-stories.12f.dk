/**
 * Blog posts per language. Every listing (blog index, home teasers, RSS,
 * llms.txt, related posts, the post routes) goes through `getPosts(locale)`,
 * so a translated post in src/content/blog/<locale>/ can never show up on an
 * English page, and vice versa.
 */
import { getCollection, type CollectionEntry } from "astro:content";
import { entryBaseSlug, entryLocale } from "./locales.mjs";
import type { Locale } from "./locales.mjs";
import { blogPostPath } from "./translations.mjs";

export type Post = CollectionEntry<"blog">;

/** Published posts of one language, newest first. */
export async function getPosts(locale: Locale): Promise<Post[]> {
  return (
    await getCollection("blog", (entry) => !entry.data.draft && entryLocale(entry.slug) === locale)
  ).sort((a, b) => b.data.publishDate.getTime() - a.data.publishDate.getTime());
}

/** `/blog/<slug>/` or `/<locale>/blog/<slug>/`. */
export function postPath(post: Pick<Post, "slug">): string {
  return blogPostPath(post.slug);
}

/** The slug inside the locale folder (`fr/foo` → `foo`); the route param of a post. */
export function postSlug(post: Pick<Post, "slug">): string {
  return entryBaseSlug(post.slug);
}

export { entryLocale as postLocale };
