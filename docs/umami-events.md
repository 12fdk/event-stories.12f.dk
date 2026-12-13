# Umami events (event-stories.12f.dk)

Website `event-stories` in Umami (id `0df3d4bd-48ba-46d8-b04c-bfee9f848988`).
The script loads only on the production hostname (`src/Layout.astro`), so dev,
preview and CI send nothing. Umami stores the page path with every event, so
filter by path instead of looking for per-page event names.

| Event | Fired when | Properties | Source |
|---|---|---|---|
| `appstore-click` | any App Store button is tapped | `placement` (`nav`, `hero`, `cta`, `seo-top`, `seo-result`, `seo-end`), `page` (tool/landing slug, seo-* only), `src` (when the visit came via `/go`) | `data-umami-event` attrs; ToolCTA |
| `playstore-click` | Google Play button (hidden today) | `placement` | `data-umami-event` attrs |
| `blog-inline-cta-<slug>` | mid-article App Store card on a post | `src` | `src/plugins/rehype-inline-cta.mjs` |
| `blog-cta-end-<slug>` | end-of-post App Store box | `src` | `src/components/blog/InlineCTA.astro` |
| `social-landing` | the `/go` hop from a social bio link | `src` | `src/pages/go.astro` |
| `social-landing-home` | a page opened with a valid `?src=` | `src`, `path` | `src/components/SourceAttribution.astro` |
| `cta-view` | an App Store box is at least half visible (or fills half the screen), once per box per view | `cta` (the box's `data-cta-id`), `placement` (`top`, `result`, `end`, `inline`) | `src/components/EngagementTracking.astro` |
| `tool-use` | first input on a calculator, once per view | `tool` | EngagementTracking |
| `tool-result` | calculator inputs settle (3 s idle), max 3 per view, only when the inputs changed | `tool` + the marked fields; headcounts are bucketed (`21-30`), never exact | EngagementTracking |
| `tool-action` | print, result tabs, add/remove dish, "deadline passed", reset rates | `tool`, `action` | `data-umami-event` attrs on the buttons |
| `faq-open` | an FAQ `<details>` question is opened, once each | `page`, `q` (first 50 chars) | EngagementTracking |
| `tool-link-click` | a link to `/tools/*` or a `*-planner-app/` page is clicked | `to`, `area` (`content`, `nav`, `footer`, `cta`), `from` | EngagementTracking |

## Useful reads

- **Store-tap rate per page:** `appstore-click` ÷ pageviews, filtered by path.
- **CTA click rate:** `appstore-click` with `placement=seo-result` ÷ `cta-view` with `placement=result`, per path.
- **Calculator engagement:** `tool-use` ÷ pageviews per tool; `tool-result` props show which headcounts and party styles people plan for.
- **Blog → tool flow:** `tool-link-click` with `area=content`, grouped by `from`.
- **Downloads per page** are not in Umami: use App Store Connect campaigns `ct=seo-<slug>`, `ct=blog-<slug>`, `ct=site-event-stories`.

## Adding a calculator

Put `data-tool="<slug>"` on the element wrapping the form and the result, and
`data-track-field="<name>"` (plus `data-track-kind="count"` for headcounts) on
the inputs that should appear in `tool-result`. Buttons get
`data-umami-event="tool-action" data-umami-event-tool="<slug>" data-umami-event-action="<what>"`.
