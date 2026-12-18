/**
 * Reads the blog's Markdown files straight from disk (build time only).
 *
 * astro.config.mjs runs before the content layer exists, so the sitemap needs
 * its own view of the posts. The layouts use the same scan, so hreflang tags
 * and sitemap alternates can never disagree.
 *
 * English posts:    src/content/blog/<slug>.md          → entry slug `<slug>`
 * Translated posts: src/content/blog/<locale>/<slug>.md → entry slug `<locale>/<slug>`
 *
 * Same rules as Astro's content collection: `_`-prefixed files are skipped,
 * and a frontmatter `slug:` replaces the whole entry slug (a translated post
 * must then write `slug: fr/<slug>`). The locale comes from that slug, as in
 * getPosts. src/i18n/blog.ts asserts at build time that both views agree.
 */
import fs from "node:fs";
import path from "node:path";
import { DEFAULT_LOCALE, LOCALES, entryLocale } from "./locales.mjs";

export const BLOG_DIR = "src/content/blog";

const field = (raw, name) =>
  raw.match(new RegExp(`^${name}:\\s*(.+?)\\s*$`, "m"))?.[1]?.replace(/^['"]|['"]$/g, "");

/** Frontmatter fields the index and sitemap need, read with a regex (no YAML dep). */
export function parseFrontmatter(raw) {
  const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
  return {
    slug: field(fm, "slug"),
    translationOf: field(fm, "translationOf"),
    draft: field(fm, "draft") === "true",
    publishDate: field(fm, "publishDate"),
    updatedDate: field(fm, "updatedDate"),
  };
}

/**
 * @param {string} dir  the blog content folder
 * @returns {{slug: string, locale: string, translationOf?: string, draft: boolean, publishDate?: string, updatedDate?: string}[]}
 */
export function readBlogEntries(dir = BLOG_DIR) {
  const out = [];
  const read = (folder) => {
    const abs = path.join(dir, folder);
    if (!fs.existsSync(abs)) return;
    for (const file of fs.readdirSync(abs)) {
      if (!/\.mdx?$/.test(file) || file.startsWith("_")) continue;
      const base = file.replace(/\.mdx?$/, "");
      const { slug: override, ...fm } = parseFrontmatter(fs.readFileSync(path.join(abs, file), "utf8"));
      const slug = override || (folder ? `${folder}/${base}` : base);
      out.push({ slug, locale: entryLocale(slug), ...fm });
    }
  };
  read("");
  for (const locale of LOCALES) if (locale !== DEFAULT_LOCALE) read(locale);
  return out;
}
