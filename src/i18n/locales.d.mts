export type Locale = "en" | "pt-br" | "fr" | "de";
export interface LocaleMeta {
  hreflang: string;
  ogLocale: string;
  storefront: string | null;
  dateLocale: string;
  label: string;
}
export const DEFAULT_LOCALE: "en";
export const LOCALES: readonly Locale[];
export const LOCALE_META: Record<Locale, LocaleMeta>;
export function isLocale(value: unknown): value is Locale;
export function localeFromPath(pathname?: string): Locale;
export function stripLocale(pathname?: string): string;
export function localizePath(path: string, locale?: Locale): string;
export function homePath(locale?: Locale): string;
export function entryLocale(entrySlug?: string): Locale;
export function entryBaseSlug(entrySlug?: string): string;
