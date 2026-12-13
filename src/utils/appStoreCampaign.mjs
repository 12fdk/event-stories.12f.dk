/**
 * App Store campaign links.
 *
 * Apple fills the App Store Connect Campaign column from `ct` (max 40
 * characters). `mt=8` selects the iOS storefront. Do not add `pt=` unless a
 * link already carries a provider token.
 *
 *   homepage / site chrome  site-event-stories
 *   a blog post             blog-<post-slug>   (truncated to 40)
 *   a tool / landing page   seo-<page-slug>    (truncated to 40)
 *   llms.txt / ai.txt       llms-event-stories
 *
 * Translated pages (src/i18n) link to their own storefront
 * (apps.apple.com/br/..., /fr/..., /de/...) and carry the locale in the token:
 *
 *   localized home          site-event-stories-<locale>   (site-event-stories-pt-br)
 *   translated blog post    blog-<locale>-<post-slug>     (entry slug `fr/<slug>`)
 *   translated tool page    seo-<locale>-<page-slug>      (slug `fr/outils/<slug>`)
 *
 * English links keep Apple's storefront-less URL, unchanged.
 */
import { DEFAULT_LOCALE, LOCALE_META, isLocale } from "../i18n/locales.mjs";

export const APP_ID = "6755695151";
export const CT_MAX = 40;

export const SITE_TOKEN = "site-event-stories";
export const LLMS_TOKEN = "llms-event-stories";

/** Truncate a campaign token to Apple's 40-character `ct` limit. */
export function campaignToken(token) {
  return String(token ?? "").slice(0, CT_MAX);
}

/** App Store storefront for a locale (`br`, `fr`, `de`), or null for English. */
export function storefrontFor(locale) {
  return isLocale(locale) ? LOCALE_META[locale].storefront : null;
}

/** The locale named by the first segment of a slug (`fr/outils/x` → `fr`), else English. */
function slugLocale(slug) {
  const first = String(slug ?? "").replace(/^\/+/, "").split("/")[0];
  return first !== DEFAULT_LOCALE && isLocale(first) ? first : DEFAULT_LOCALE;
}

/**
 * `https://apps.apple.com/app/id6755695151?ct=<token>&mt=8`, or with
 * `storefront: "fr"` `https://apps.apple.com/fr/app/id6755695151?ct=<token>&mt=8`.
 *
 * When `preservePtFrom` is an existing App Store URL that already has `pt`,
 * that provider token is copied across. It is never invented.
 */
export function campaignUrl(token, { preservePtFrom, storefront } = {}) {
  const url = new URL(`https://apps.apple.com${storefront ? `/${storefront}` : ""}/app/id${APP_ID}`);
  url.searchParams.set("ct", campaignToken(token));
  if (preservePtFrom) {
    try {
      const pt = new URL(String(preservePtFrom), "https://apps.apple.com").searchParams.get("pt");
      if (pt) url.searchParams.set("pt", pt);
    } catch {
      // Not a URL. Leave pt off.
    }
  }
  url.searchParams.set("mt", "8");
  return url.toString();
}

export const SITE_APP_STORE_URL = campaignUrl(SITE_TOKEN);

/** `site-event-stories` for English, `site-event-stories-<locale>` for a localized home. */
export function siteCampaignToken(locale = DEFAULT_LOCALE) {
  return campaignToken(locale === DEFAULT_LOCALE ? SITE_TOKEN : `${SITE_TOKEN}-${locale}`);
}

/** The home page / site chrome App Store link for a locale, on its storefront. */
export function siteAppStoreUrl(locale = DEFAULT_LOCALE) {
  return campaignUrl(siteCampaignToken(locale), { storefront: storefrontFor(locale) });
}
export const LLMS_APP_STORE_URL = campaignUrl(LLMS_TOKEN);

/** `blog-<slug>` (`blog-fr-<slug>` for entry `fr/<slug>`), truncated to 40 characters. */
export function blogCampaignToken(slug) {
  const clean = String(slug ?? "")
    .replace(/\.mdx?$/, "")
    .replace(/^\/+|\/+$/g, "")
    .replace(/\//g, "-");
  return campaignToken(`blog-${clean}`);
}

/** Translated entries (`fr/<slug>`) get their locale's storefront unless `storefront` is given. */
export function blogCampaignUrl(slug, options = {}) {
  return campaignUrl(blogCampaignToken(slug), {
    storefront: storefrontFor(slugLocale(slug)),
    ...options,
  });
}

/** `seo-<slug>` for the tool and landing pages, truncated to 40 characters. */
export function seoCampaignToken(slug) {
  const clean = String(slug ?? "").replace(/^\/+|\/+$/g, "").replace(/\//g, "-");
  return campaignToken(`seo-${clean}`);
}

/** A slug under a locale (`fr/outils/<slug>`) gets that locale's storefront. */
export function seoCampaignUrl(slug, options = {}) {
  return campaignUrl(seoCampaignToken(slug), {
    storefront: storefrontFor(slugLocale(slug)),
    ...options,
  });
}
