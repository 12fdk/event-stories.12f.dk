import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwind from "@astrojs/tailwind";
import sitemap from "@astrojs/sitemap";
import { rehypeInlineCta } from "./src/plugins/rehype-inline-cta.mjs";
import cleanHtml from "./src/plugins/clean-html.mjs";
import { readBlogEntries } from "./src/i18n/contentScan.mjs";
import { blogPostPath, buildTranslationIndex, hreflangLinks } from "./src/i18n/translations.mjs";
import { DEFAULT_LOCALE, LOCALES, localizePath } from "./src/i18n/locales.mjs";

const SITE = "https://event-stories.12f.dk";
const blogEntries = readBlogEntries();
const translations = buildTranslationIndex(blogEntries);

/**
 * lastmod per blog post (every language), read from its own frontmatter
 * (updatedDate if it has one, else publishDate). A date is only emitted when
 * we actually know it — never guessed, never in the future.
 */
function blogLastmod() {
  const dates = new Map();
  const today = new Date();

  for (const entry of blogEntries) {
    const stamp = entry.updatedDate ?? entry.publishDate;
    if (!stamp) continue;
    const date = new Date(stamp);
    if (Number.isNaN(date.valueOf()) || date > today) continue;
    dates.set(new URL(blogPostPath(entry.slug), SITE).href, { date, locale: entry.locale });
  }
  return dates;
}

const postDates = blogLastmod();

/** The newest post date of a locale (its blog index changes when that post does). */
function newestPost(locale) {
  const dates = [...postDates.values()].filter((d) => d.locale === locale).map((d) => d.date.valueOf());
  return dates.length ? new Date(Math.max(...dates)) : null;
}
const blogIndexes = new Map(
  LOCALES.map((l) => [new URL(localizePath("/blog/", l), SITE).href, l]),
);

// https://astro.build/config
export default defineConfig({
  site: "https://event-stories.12f.dk",
  base: "/",
  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          api: "modern-compiler",
        },
      },
    },
    build: {
      // Improve code splitting for better caching
      rollupOptions: {
        output: {
          manualChunks: {
            'framer-motion': ['framer-motion'],
            'swiper': ['swiper'],
          },
        },
      },
    },
  },
  image: {
    // Enable image optimization with sharp
    service: {
      entrypoint: 'astro/assets/services/sharp',
      config: {
        limitInputPixels: false,
      },
    },
  },
  markdown: {
    // rehypeInlineCta renders the mid-article App Store CTA card on blog
    // posts, placed from each post's own structure.
    rehypePlugins: [rehypeInlineCta],
  },
  integrations: [
    react(),
    tailwind(),
    sitemap({
      changefreq: "weekly",
      priority: 0.7,
      // /app is a redirect stub, /404 is the error page, and /go/ is the
      // source-attribution tracking hop — none of them belongs in the index.
      filter: (page) =>
        !page.includes("/app/") && !page.includes("/404") && !page.endsWith("/go/"),
      serialize(item) {
        if (item.url === `${SITE}/` || LOCALES.some((l) => l !== DEFAULT_LOCALE && item.url === `${SITE}/${l}/`)) {
          item.priority = 1.0;
          item.changefreq = "weekly";
        }
        if (
          item.url.includes("privacy-policy") ||
          item.url.includes("terms-and-conditions") ||
          item.url.includes("cookies-policy")
        ) {
          item.priority = 0.3;
          item.changefreq = "yearly";
        }

        const lastmod = postDates.get(item.url);
        if (lastmod) {
          item.lastmod = lastmod.date.toISOString();
        } else if (blogIndexes.has(item.url)) {
          // The index changes when its newest post does.
          const newest = newestPost(blogIndexes.get(item.url));
          if (newest) item.lastmod = newest.toISOString();
        }

        // hreflang alternates (xhtml:link), only for pages that exist in more
        // than one language — the same index the pages' <link hreflang> use.
        const links = hreflangLinks(translations, new URL(item.url).pathname, SITE);
        if (links.length) item.links = links.map((l) => ({ lang: l.hreflang, url: l.href }));
        return item;
      },
    }),
    // Last: strip React's stray NUL bytes from dist/**/*.html and fail the
    // build on any other corrupted HTML (issue #86).
    cleanHtml(),
  ],
});
