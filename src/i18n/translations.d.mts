import type { Locale } from "./locales.mjs";

export type PathsByLocale = Partial<Record<Locale, string>>;
export interface PostRef {
  slug: string;
  translationOf?: string | undefined;
  draft?: boolean | undefined;
}
export interface TranslationIndex {
  byKey: Record<string, PathsByLocale>;
  byPath: Record<string, string>;
}
export interface Alternate {
  locale: Locale;
  path: string;
}
export interface HreflangLink {
  locale: Locale;
  hreflang: string;
  href: string;
}
export const PAGE_TRANSLATIONS: Record<string, PathsByLocale>;
export function blogPostPath(entrySlug: string): string;
export function blogTranslationGroups(posts?: PostRef[]): Record<string, PathsByLocale>;
export function buildTranslationIndex(
  posts?: PostRef[],
  pages?: Record<string, PathsByLocale>,
): TranslationIndex;
export function normalizePath(path?: string): string;
export function pageKeyForPath(index: TranslationIndex, path: string): string | null;
export function translationsFor(index: TranslationIndex, keyOrPath: string): Alternate[];
export function hreflangLinks(
  index: TranslationIndex,
  keyOrPath: string,
  site: string | URL | undefined,
): HreflangLink[];
