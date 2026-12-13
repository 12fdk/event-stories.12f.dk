# Umami events (event-stories.12f.dk)

Website `event-stories` in Umami (id `0df3d4bd-48ba-46d8-b04c-bfee9f848988`).
The script loads only on the production hostname (`src/Layout.astro`), so dev,
preview and CI send nothing. Umami stores the page path with every event, so
filter by path instead of looking for per-page event names.

| Event | Fired when | Properties | Source |
|---|---|---|---|
| `appstore-click` | **every** App Store link tap on the site (one event for the whole store-tap funnel) | `placement` (below), `page` (post or tool slug where there is one), `src` (when the visit came via `/go`) | `data-umami-event` attrs; untagged App Store links are caught by EngagementTracking (`placement=link`) |
| `playstore-click` | Google Play button (hidden today) | `placement` | `data-umami-event` attrs |
| `social-landing` | the `/go` hop from a social bio link | `src` | `src/pages/go.astro` |
| `social-landing-home` | a page opened with a valid `?src=` | `src`, `path` | `src/components/SourceAttribution.astro` |
| `cta-view` | an App Store box is at least half visible (or fills half the screen), once per box per view | `cta` (the box's `data-cta-id`), `placement` (`top`, `result`, `end`, `inline`) | `src/components/EngagementTracking.astro` |
| `tool-use` | first input on a calculator, once per view | `tool`, `locale` (translated pages only) | EngagementTracking |
| `tool-result` | calculator inputs settle (3 s idle), max 3 per view, only when the inputs changed | `tool` + the marked fields; headcounts are bucketed (`21-30`), never exact; `locale` (translated pages only) | EngagementTracking |
| `tool-action` | print, result tabs, add/remove dish, "deadline passed", reset rates, timeline `copy` and `clock-12h`/`clock-24h` | `tool`, `action`, `locale` (translated pages only) | `data-umami-event` attrs on the buttons |
| `faq-open` | an FAQ `<details>` question is opened, once each | `page`, `q` (first 50 chars) | EngagementTracking |
| `tool-link-click` | a link to `/tools/*`, a `*-planner-app/` page or the `/weddings/` and `/parties/` hubs is clicked | `to`, `area` (`content`, `nav`, `footer`, `cta`), `from` | EngagementTracking |
| `language-switch` | a link in the language switcher (navbar menu or footer) to another language of the page | `to` (`en`, `pt-br`, `fr`, `de`) | `src/components/languageSwitcher` |

### `appstore-click` placements

| placement | where |
|---|---|
| `nav` | navbar "Get the app" (desktop and mobile menu) |
| `hero` | homepage hero button |
| `section` | homepage section CTAs |
| `banner` | app banner at the end of the homepage |
| `sticky` | sticky download bar (phones) |
| `404` | the 404 page |
| `blog-inline` | mid-article App Store card on a post (`page` = post slug) |
| `blog-text` | a plain App Store link in a post's text (`page` = post slug) |
| `blog-end` | end-of-post App Store box (`page` = post slug) |
| `seo-top`, `seo-result`, `seo-end` | tool, use-case and hub pages (`page` = slug: `tools/party-timeline-generator`, `weddings`, `parties`, ...) |
| `link` | any other App Store link without its own tag (safety net; also `area`, `from`) |

### Translated pages

`/pt-br/`, `/fr/`, `/de/` (and translated posts/tools under them) use the same
events and placements as English. Filter by path for a language. Their App
Store links go to the local storefront (`apps.apple.com/br/...`, `/fr/`,
`/de/`) with the locale in the campaign token: `site-event-stories-<locale>`,
`blog-<locale>-<slug>`, `seo-<locale>-<page>`. A translated post's `page`
property is `<locale>/<slug>`.

A translated calculator keeps the English `tool` name (`party-food-calculator`
on `/pt-br/tools/calculadora-de-comida-para-festa/`, `/fr/tools/calcul-quantite-nourriture-par-personne/`
and `/de/tools/essen-pro-person-rechner/`), so tool events add up across
languages. Its `tool-use`, `tool-result` and `tool-action` events add
`locale` (`pt-br`, `fr`, `de`); English sends no `locale`, so "no locale" =
English. Field values in `tool-result` (`style`, `time`, `hours`, ...) are the
same keys in every language. Its CTAs use `page` = `<locale>/tools/<slug>`
(campaign `seo-<locale>-tools-<slug>`, cut to Apple's 40 characters).

## Useful reads

- **Store-tap rate per page:** `appstore-click` ÷ pageviews, filtered by path.
- **CTA click rate:** `appstore-click` with `placement=seo-result` ÷ `cta-view` with `placement=result`, per path.
- **Calculator engagement:** `tool-use` ÷ pageviews per tool; `tool-result` props show which headcounts and party styles people plan for.
- **Timeline generator:** `tool-result` with `tool=party-timeline-generator` carries `type` (party type id), `start` (`14:00`), `length` (minutes) and `cake`/`speeches`/`games`/`gifts` (`yes`/`no`): which parties and moments people plan.
- **Hubs:** `tool-link-click` with `from=/weddings/` or `from=/parties/` counts clicks from a hub to a tool or landing page; for clicks into posts, run a journey report from the hub path.
- **Blog → tool flow:** `tool-link-click` with `area=content`, grouped by `from`.
- **Downloads per page** are not in Umami: use App Store Connect campaigns `ct=seo-<slug>`, `ct=blog-<slug>`, `ct=site-event-stories`.

## Adding a calculator

Put `data-tool="<slug>"` on the element wrapping the form and the result, and
`data-track-field="<name>"` (plus `data-track-kind="count"` for headcounts) on
the inputs that should appear in `tool-result`. On a translated page add
`data-locale="<locale>"` next to `data-tool`, and
`data-umami-event-locale="<locale>"` on its `tool-action` buttons. Buttons get
`data-umami-event="tool-action" data-umami-event-tool="<slug>" data-umami-event-action="<what>"`.
