/**
 * i18n entry point for .astro pages and layouts (build time; reads the blog
 * folder from disk). React islands import ./ui and ./locales.mjs directly.
 *
 *   localeFromPath("/fr/")          → "fr"
 *   alternatesFor("/fr/")           → [{locale:"en",path:"/"}, {locale:"pt-br",...}, ...]
 *   alternatesFor("home")           → same, by page key
 *   hreflangFor("/fr/", Astro.site) → [{hreflang:"en",href}, ..., {hreflang:"x-default",href}]
 */
import { readBlogEntries } from "./contentScan.mjs";
import { buildTranslationIndex, hreflangLinks, translationsFor } from "./translations.mjs";
import type { Alternate, HreflangLink, TranslationIndex } from "./translations.mjs";

export * from "./locales.mjs";
export { PAGE_TRANSLATIONS, blogPostPath } from "./translations.mjs";
export { t, ui, formatDate, type UIStrings } from "./ui";
export type { Locale } from "./locales.mjs";
export type { Alternate, HreflangLink } from "./translations.mjs";

let cached: TranslationIndex | undefined;

/** The translation index (static pages + blog posts). Rebuilt on every call in dev. */
export function translationIndex(): TranslationIndex {
  if (!cached || import.meta.env.DEV) {
    cached = buildTranslationIndex(readBlogEntries());
  }
  return cached;
}

/** Every language a page (key or URL path) exists in. One entry = untranslated. */
export function alternatesFor(keyOrPath: string): Alternate[] {
  return translationsFor(translationIndex(), keyOrPath);
}

/** hreflang links incl. x-default; empty for untranslated pages. */
export function hreflangFor(keyOrPath: string, site: URL | string | undefined): HreflangLink[] {
  return hreflangLinks(translationIndex(), keyOrPath, site);
}
