/**
 * Locales of the site. Plain .mjs so astro.config.mjs, the rehype plugin, the
 * React islands and `node --test` can all import it without a TS step.
 *
 * English is the default and lives at the root (`/`, `/blog/...`). Every other
 * locale lives under its own prefix (`/pt-br/`, `/fr/`, `/de/`). The URL
 * prefix is lower case; `hreflang`/`<html lang>` use the BCP 47 form.
 */

export const DEFAULT_LOCALE = "en";

/** Order used everywhere: hreflang lists, the language switcher, the sitemap. */
export const LOCALES = /** @type {const} */ (["en", "pt-br", "fr", "de"]);

/**
 * - `hreflang`   value for <link rel="alternate" hreflang> and <html lang>
 * - `ogLocale`   Open Graph locale (language_TERRITORY)
 * - `storefront` App Store storefront path segment (null = Apple's geo default)
 * - `dateLocale` Intl locale for dates and numbers
 * - `label`      the language's own name, for the switcher
 */
export const LOCALE_META = {
  en: { hreflang: "en", ogLocale: "en_US", storefront: null, dateLocale: "en-US", label: "English" },
  "pt-br": { hreflang: "pt-BR", ogLocale: "pt_BR", storefront: "br", dateLocale: "pt-BR", label: "Português (Brasil)" },
  fr: { hreflang: "fr", ogLocale: "fr_FR", storefront: "fr", dateLocale: "fr-FR", label: "Français" },
  de: { hreflang: "de", ogLocale: "de_DE", storefront: "de", dateLocale: "de-DE", label: "Deutsch" },
};

/** @param {unknown} value */
export function isLocale(value) {
  return typeof value === "string" && LOCALES.includes(/** @type {any} */ (value));
}

/** The locale a path belongs to: its first segment if that is a non-default locale, else English. */
export function localeFromPath(pathname = "/") {
  const first = String(pathname).split("/").filter(Boolean)[0]?.toLowerCase();
  return first && first !== DEFAULT_LOCALE && isLocale(first) ? first : DEFAULT_LOCALE;
}

/** `/fr/blog/x/` → `/blog/x/`. English paths come back unchanged. */
export function stripLocale(pathname = "/") {
  const locale = localeFromPath(pathname);
  if (locale === DEFAULT_LOCALE) return pathname || "/";
  const rest = String(pathname).replace(new RegExp(`^/${locale}(?=/|$)`, "i"), "");
  return rest === "" ? "/" : rest;
}

/** Prefix a root-relative path with the locale: (`/blog/`, `fr`) → `/fr/blog/`. Anchors and absolute URLs pass through. */
export function localizePath(path, locale = DEFAULT_LOCALE) {
  const p = String(path ?? "/");
  if (locale === DEFAULT_LOCALE || !p.startsWith("/")) return p;
  return p === "/" ? `/${locale}/` : `/${locale}${p}`;
}

/** Home page of a locale: `/`, `/fr/`, ... */
export function homePath(locale = DEFAULT_LOCALE) {
  return localizePath("/", locale);
}

/** The locale of a blog content entry, from its folder: `fr/slug` → `fr`, `slug` → `en`. */
export function entryLocale(entrySlug = "") {
  const first = String(entrySlug).split("/")[0];
  return first !== DEFAULT_LOCALE && isLocale(first) && String(entrySlug).includes("/") ? first : DEFAULT_LOCALE;
}

/** The slug of a blog entry without its locale folder: `fr/slug` → `slug`. */
export function entryBaseSlug(entrySlug = "") {
  const locale = entryLocale(entrySlug);
  return locale === DEFAULT_LOCALE ? String(entrySlug) : String(entrySlug).slice(locale.length + 1);
}
