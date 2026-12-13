/**
 * Which pages exist in which languages.
 *
 * Every hreflang tag, sitemap alternate and language-switcher entry comes from
 * this one index, so a page only ever points at translations that really
 * exist. Pure functions (no fs), shared by astro.config.mjs and the layouts.
 *
 * A *page key* names one piece of content across languages:
 *   - static pages:  the key in PAGE_TRANSLATIONS (`home`, `tools/party-food-calculator`)
 *   - blog posts:    `blog/<english-slug>`
 *   - blog index:    `blog` (derived: every locale with at least one post)
 */
import { DEFAULT_LOCALE, LOCALES, LOCALE_META, entryBaseSlug, entryLocale, isLocale } from "./locales.mjs";

/**
 * Static pages that exist in more than one language: key → locale → path.
 * Add the locale here when you add a translated route under src/pages/<locale>/.
 * Paths end with a slash, like the built URLs.
 */
export const PAGE_TRANSLATIONS = {
  home: { en: "/", "pt-br": "/pt-br/", fr: "/fr/", de: "/de/" },
  "tools/party-food-calculator": {
    en: "/tools/party-food-calculator/",
    "pt-br": "/pt-br/tools/calculadora-de-comida-para-festa/",
    fr: "/fr/tools/calcul-quantite-nourriture-par-personne/",
    de: "/de/tools/essen-pro-person-rechner/",
  },
};

/** URL path of a blog entry: `slug` → `/blog/slug/`, `fr/slug` → `/fr/blog/slug/`. */
export function blogPostPath(entrySlug) {
  const locale = entryLocale(entrySlug);
  const base = entryBaseSlug(entrySlug);
  return locale === DEFAULT_LOCALE ? `/blog/${base}/` : `/${locale}/blog/${base}/`;
}

/**
 * Group blog entries into translation sets keyed `blog/<english-slug>`.
 *
 * @param {{slug: string, translationOf?: string, draft?: boolean}[]} posts
 *   `slug` is the content entry slug (`foo` or `fr/foo`); a translated entry
 *   names its English original in `translationOf`.
 * @returns {Record<string, Record<string, string>>}
 */
export function blogTranslationGroups(posts = []) {
  const live = posts.filter((p) => !p.draft);
  const groups = {};
  for (const p of live) {
    if (entryLocale(p.slug) === DEFAULT_LOCALE) {
      groups[`blog/${p.slug}`] = { [DEFAULT_LOCALE]: blogPostPath(p.slug) };
    }
  }
  // The blog index: /blog/ plus /<locale>/blog/ for every locale with a post.
  groups.blog = { [DEFAULT_LOCALE]: "/blog/" };
  for (const p of live) {
    const locale = entryLocale(p.slug);
    if (locale === DEFAULT_LOCALE) continue;
    groups.blog[locale] = `/${locale}/blog/`;
    // A translation without an English original stands alone (no alternates).
    const key = p.translationOf ? `blog/${p.translationOf}` : `blog/${p.slug}`;
    if (p.translationOf && !groups[key]) {
      throw new Error(
        `Blog post "${p.slug}" has translationOf: "${p.translationOf}", but no English post has that slug.`,
      );
    }
    groups[key] ??= {};
    if (groups[key][locale]) {
      throw new Error(`Two ${locale} posts claim to translate "${p.translationOf}".`);
    }
    groups[key][locale] = blogPostPath(p.slug);
  }
  return groups;
}

/**
 * @param {{slug: string, translationOf?: string, draft?: boolean}[]} posts
 * @param {Record<string, Record<string, string>>} pages
 */
export function buildTranslationIndex(posts = [], pages = PAGE_TRANSLATIONS) {
  const byKey = { ...pages, ...blogTranslationGroups(posts) };
  const byPath = {};
  for (const [key, paths] of Object.entries(byKey)) {
    for (const [locale, path] of Object.entries(paths)) {
      if (!isLocale(locale)) throw new Error(`Unknown locale "${locale}" in "${key}".`);
      byPath[normalizePath(path)] = key;
    }
  }
  return { byKey, byPath };
}

/** `/fr` → `/fr/`, `/blog/x/index.html` → `/blog/x/`. */
export function normalizePath(path = "/") {
  let p = String(path).replace(/index\.html$/, "");
  if (!p.startsWith("/")) p = `/${p}`;
  if (!p.endsWith("/")) p = `${p}/`;
  return p;
}

/** The page key for a URL path, or null when the page has no translation entry. */
export function pageKeyForPath(index, path) {
  return index.byPath[normalizePath(path)] ?? null;
}

/**
 * Every language a page exists in, in LOCALES order.
 * Accepts a page key (`home`, `blog/<slug>`) or a URL path (`/fr/`).
 * @returns {{locale: string, path: string}[]}  empty when unknown
 */
export function translationsFor(index, keyOrPath) {
  const key = index.byKey[keyOrPath] ? keyOrPath : pageKeyForPath(index, keyOrPath);
  const paths = key ? index.byKey[key] : null;
  if (!paths) return [];
  return LOCALES.filter((l) => paths[l]).map((locale) => ({ locale, path: paths[locale] }));
}

/**
 * hreflang alternates for a page: one per existing language plus `x-default`
 * (the English page). Empty when the page exists in one language only, so
 * untranslated pages carry no hreflang at all.
 * @returns {{hreflang: string, href: string, locale: string}[]}
 */
export function hreflangLinks(index, keyOrPath, site) {
  const set = translationsFor(index, keyOrPath);
  if (set.length < 2) return [];
  const abs = (p) => new URL(p, site).href;
  const links = set.map(({ locale, path }) => ({
    locale,
    hreflang: LOCALE_META[locale].hreflang,
    href: abs(path),
  }));
  const en = set.find((s) => s.locale === DEFAULT_LOCALE);
  if (en) links.push({ locale: DEFAULT_LOCALE, hreflang: "x-default", href: abs(en.path) });
  return links;
}
