# Event Stories Landing Page

## Project Overview
Static landing page for the **Event Stories: Party Planner** iOS app, hosted on GitHub Pages at `event-stories.12f.dk`.

Based on [mobile-app-landing-template](https://github.com/sofiyevsr/mobile-app-landing-template).

## Tech Stack
- **Framework**: Astro + React
- **Language**: TypeScript
- **Styling**: TailwindCSS + DaisyUI
- **Package Manager**: pnpm
- **Node Version**: 20+

## App Store Integration
The website should automatically pull data from the iOS App Store:

- **App Store URL**: https://apps.apple.com/dk/app/event-stories-party-planner/id6755695151
- **App ID**: 6755695151
- **Bundle ID**: 12f.event-stories

### Data to Fetch Automatically
- App icon
- Screenshots
- App name and description
- Version info
- Rating/reviews (if available)
- Price information

### App Store Lookup API
```
https://itunes.apple.com/lookup?id=6755695151&country=dk
```

## Development

### Local Development (Docker)
```bash
docker-compose up
```
Site available at: http://localhost:4321

### Local Development (Native)
```bash
pnpm install
pnpm dev
```

### Build for Production
```bash
pnpm build
```
Output in `dist/` folder.

### Tests
```bash
make test
```
Stdlib `unittest` for `tools/` (no deps). Run before every PR, together with `pnpm build`.

### Blog topic research
`python3 tools/reddit-topics.py` prints a ranked digest of what hosts ask on
Reddit (stdlib, slow by design: ~1 feed/minute, cached in `.cache/`). The weekly
Hermes blog job runs it first; see `prompt.md` §2.

## Languages (i18n)
English lives at the root and its URLs never change. Brazilian Portuguese,
French and German live under `/pt-br/`, `/fr/`, `/de/`. Everything is in
`src/i18n/`:

| File | What |
|---|---|
| `locales.mjs` | `LOCALES`, `LOCALE_META` (hreflang, og:locale, App Store storefront, date locale, label), `localeFromPath`, `localizePath`, `homePath`, `entryLocale` |
| `translations.mjs` | which page exists in which language: `PAGE_TRANSLATIONS` (static pages) + blog groups from `translationOf`; `translationsFor`, `hreflangLinks` |
| `index.ts` | for .astro files: `alternatesFor(keyOrPath)`, `hreflangFor(keyOrPath, site)`, re-exports `t`, `formatDate`, locales |
| `ui.ts` | typed UI-string dictionary (nav, footer, App Store badges/CTAs, blog chrome, tool chrome, switcher, schema). `t(locale).blog.minRead(7)`. `en` = the exact English strings; every locale must fill every key |
| `useUi.ts` | `useUi()` for React islands (locale from `ConfigContext`) |
| `blog.ts` | `getPosts(locale)`, `postPath(post)`, `postSlug(post)`: **every** post listing goes through `getPosts` |
| `home/<locale>.ts` | text of the localized home (`HomeCopy`); `localizedHomeConfig`, `localizedChrome` build the config |

Rules:
- The language comes from the URL. `Layout.astro` sets `<html lang>`,
  `content-language`, `og:locale` (+ `og:locale:alternate`), the self
  canonical, JSON-LD `inLanguage`, and `<link rel="alternate" hreflang>` for
  every existing translation plus `x-default` → English. Untranslated pages get
  no hreflang and no language switcher. The sitemap (`astro.config.mjs`) adds
  the same alternates from the same index.
- **Translated blog post:** `src/content/blog/<locale>/<slug>.md` (slug in the
  target language). Frontmatter = the English schema plus
  `translationOf: <english-slug>`. It is served at `/<locale>/blog/<slug>/` by
  `src/pages/[locale]/blog/[...slug].astro`; `/<locale>/blog/` appears with the
  first post. English routes, RSS and llms.txt use `getPosts("en")` and never
  see it. Its App Store links go to the local storefront with
  `ct=blog-<locale>-<slug>`; Umami `page` = `<locale>/<slug>`. Mid-article and
  end CTA copy per locale: `src/utils/blogCta.mjs` (`TOPICS_BY_LOCALE`,
  `CARD_CHROME`). `relatedSlugs` may name posts of the same language.
- **Translated tool page:** a route file under `src/pages/<locale>/tools/<slug>.astro`
  (slug in the target language) using `ToolLayout`. Add the pair to
  `PAGE_TRANSLATIONS` in `translations.mjs`, e.g.
  `"tools/party-food-calculator": { en: "/tools/party-food-calculator/", fr: "/fr/tools/<slug>/" }`.
  Give `ToolCTA` a `slug` starting with the locale (`fr/tools/<slug>`) so the
  token is `seo-fr-tools-<slug>`; storefront and chrome follow the URL.
  A translated `/tools/` index goes in `PAGE_TRANSLATIONS.tools` (the navbar
  then links it instead of the English one).
- App Store links on translated pages always use `siteAppStoreUrl(locale)`,
  `blogCampaignUrl("<locale>/<slug>")` or `seoCampaignUrl("<locale>/...")`
  (`src/utils/appStoreCampaign.mjs`) and keep the Umami placements in
  `docs/umami-events.md`.
- Translations are written for the market (search terms people use), not word
  for word. pt-BR uses "você", fr "vous", de "du" (like the App Store listing).
- Tests: `src/i18n/i18n.test.mjs` (part of `make test`).

## Configuration
Main configuration in `src/utils/config.ts` - customize:
- App details
- Theme (DaisyUI themes available)
- Feature sections
- Testimonials
- Partner logos

## Deployment
- **Host**: GitHub Pages
- **Domain**: event-stories.12f.dk
- **Branch**: Deploy from `gh-pages` branch or use GitHub Actions

### GitHub Pages Setup
1. Enable GitHub Pages in repository settings
2. Configure custom domain: `event-stories.12f.dk`
3. Add CNAME file with domain
4. Configure DNS: CNAME record pointing to `<username>.github.io`

## Project Structure
```
/
├── public/           # Static assets
├── src/
│   ├── components/   # React/Astro components
│   ├── layouts/      # Page layouts
│   ├── pages/        # Astro pages
│   └── utils/        # Config and utilities
├── docker-compose.yml
├── Dockerfile.dev
├── astro.config.mjs
├── tailwind.config.mjs
└── package.json
```

## App Information (Reference)
- **App Name**: Event Stories: Party Planner
- **Developer**: Robert Jensen
- **Contact**: robert@12f.dk
- **Privacy Policy**: https://www.12f.dk/event-stories/privacy-policy/
- **Category**: Productivity, Lifestyle
- **Price**: Free (Premium Lifetime available)
- **iOS Requirement**: iOS 17.0+

## Claude Code Instructions

- Always run all local tests using Docker
- Use agent-browser to test the website after making changes

### Task Management via GitHub Issues

All tasks are managed as GitHub Issues. When working on this project:

**Creating Tasks:**
- Create new tasks as GitHub issues: `gh issue create --title "Title" --body "Description"`
- Add appropriate labels if needed: `gh issue edit <number> --add-label "enhancement"`

**Working on Tasks:**
- List open issues: `gh issue list`
- View issue details: `gh issue view <number>`
- When starting work, mention the issue in commits

**Closing Tasks:**
- Close issues when completed: `gh issue close <number>`
- Or use commit messages: `git commit -m "Fix something (closes #123)"`

**Viewing Tasks:**
- Open issues in browser: `gh issue list --web`
- Repository issues: https://github.com/12fdk/event-stories.12f.dk/issues

## Current Open Issues

Run `gh issue list` to see current tasks, or visit:
https://github.com/12fdk/event-stories.12f.dk/issues
