/**
 * Engagement events for Umami, beyond pageviews and store taps.
 *
 *   tool-use         first input on a calculator, once per page view   { tool }
 *   tool-result      inputs settled (idle), at most MAX_RESULTS a view  { tool, ...fields }
 *   tool-action      print, tab, add dish, reset ...                     { tool, action }
 *                    (sent by Umami itself from data-umami-event attrs)
 *   cta-view         an App Store CTA box scrolled into view, once each  { cta, placement }
 *   faq-open         a <details> question opened, once each              { page, q }
 *   tool-link-click  a link to a tool or use-case page                    { to, area, from }
 *
 * Store taps stay `appstore-click` (placement prop) everywhere, so the
 * funnel in marketing.md keeps one event name. Umami stores the page path
 * with every event, so per-page event names are never needed.
 *
 * Plain .mjs and pure where possible, so it is unit-tested with node:test.
 * No cookies, no storage, no personal data: field values are bucketed.
 */

export const RESULT_IDLE_MS = 3000;
export const MAX_RESULTS = 3;

/** Paths that count as "tool or use-case pages" for tool-link-click: the
 *  tools, the *-planner-app landing pages and the /weddings/ and /parties/
 *  hubs. Translated tools live under the same segment with a locale first
 *  (/fr/tools/<slug>/), see src/i18n. */
export const TOOL_PATH = /^\/(?:(?:pt-br|fr|de)\/)?(tools\/|[a-z-]+-planner-app\/|weddings\/$|parties\/$)/;

/** Umami caps string values; keep props short and predictable. */
export function clip(value, max = 50) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

/**
 * Bucket a headcount so events say "21-30", never an exact number.
 * @param {unknown} raw
 * @returns {string}
 */
export function bucketCount(raw) {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return "0";
  const edges = [10, 20, 30, 50, 75, 100, 150, 200, 300];
  let lo = 1;
  for (const hi of edges) {
    if (n <= hi) return `${lo}-${hi}`;
    lo = hi + 1;
  }
  return "300+";
}

/**
 * Build tool-result props from [field, value, kind] triples read off the
 * form. kind "count" is bucketed; anything else is clipped text.
 * @param {string} tool
 * @param {Array<[string, unknown, string]>} fields
 */
export function resultPayload(tool, fields) {
  const data = { tool: clip(tool) };
  for (const [name, value, kind] of fields) {
    if (!name) continue;
    data[clip(name, 30)] = kind === "count" ? bucketCount(value) : clip(value, 40);
  }
  return data;
}

/**
 * Where a link sits, for tool-link-click.
 * @param {{ closest: (s: string) => unknown } | null} el
 */
export function linkArea(el) {
  if (!el || typeof el.closest !== "function") return "content";
  if (el.closest("footer")) return "footer";
  if (el.closest("nav")) return "nav";
  if (el.closest("[data-cta-id]")) return "cta";
  return "content";
}

/**
 * Normalise an href to a site path, or null when it is not a tool/use-case
 * page on this site.
 * @param {string} href
 * @param {string} origin
 */
export function toolPath(href, origin) {
  try {
    const url = new URL(href, origin);
    if (url.origin !== origin) return null;
    const path = url.pathname.endsWith("/") ? url.pathname : `${url.pathname}/`;
    return TOOL_PATH.test(path) ? path : null;
  } catch {
    return null;
  }
}

/** True for links to the App Store (the same origins /go accepts). */
export function isAppStoreUrl(href) {
  try {
    const { protocol, hostname } = new URL(String(href));
    return protocol === "https:" && (hostname === "apps.apple.com" || hostname === "itunes.apple.com");
  } catch {
    return false;
  }
}

/** Placement suffix of a data-cta-id ("seo-cta-tools-x-result" → "result"). */
export function ctaPlacement(ctaId) {
  const id = String(ctaId ?? "");
  // Blog ids end in the post slug, which may itself end in "-top" or "-end":
  // their prefix names the slot, so it is checked first.
  if (id.startsWith("blog-cta-end")) return "end";
  if (id.startsWith("blog-inline-cta")) return "inline";
  const m = id.match(/-(top|result|end|inline)$/);
  if (m) return m[1];
  return "other";
}
