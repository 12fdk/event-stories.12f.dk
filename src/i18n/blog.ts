/**
 * Blog posts per language. Every listing (blog index, home teasers, RSS,
 * llms.txt, related posts, the post routes) goes through `getPosts(locale)`,
 * so a translated post in src/content/blog/<locale>/ can never show up on an
 * English page, and vice versa.
 */
import { getCollection, type CollectionEntry } from "astro:content";
import { readBlogEntries } from "./contentScan.mjs";
import { entryBaseSlug, entryLocale } from "./locales.mjs";
import type { Locale } from "./locales.mjs";
import { blogPostPath } from "./translations.mjs";

export type Post = CollectionEntry<"blog">;

let scanChecked = false;

/**
 * hreflang, the sitemap and the nav read the posts from disk (contentScan.mjs).
 * Fail the build when that view and the content collection disagree, so they
 * can never link a page that was not built.
 */
async function assertScanMatchesCollection(): Promise<void> {
  if (scanChecked && !import.meta.env.DEV) return;
  const built = (await getCollection("blog", (e) => !e.data.draft)).map((e) => e.slug).sort();
  const scanned = readBlogEntries()
    .filter((e) => !e.draft)
    .map((e) => e.slug)
    .sort();
  const missing = scanned.filter((s) => !built.includes(s));
  const extra = built.filter((s) => !scanned.includes(s));
  if (missing.length || extra.length) {
    throw new Error(
      `Blog scan (src/i18n/contentScan.mjs) disagrees with the content collection. ` +
        `Scanned but not built: [${missing.join(", ")}]. Built but not scanned: [${extra.join(", ")}].`,
    );
  }
  scanChecked = true;
}

/** Published posts of one language, newest first. */
export async function getPosts(locale: Locale): Promise<Post[]> {
  await assertScanMatchesCollection();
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
