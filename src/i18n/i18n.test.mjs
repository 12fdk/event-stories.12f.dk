import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_META,
  entryBaseSlug,
  entryLocale,
  homePath,
  isLocale,
  localeFromPath,
  localizePath,
  stripLocale,
} from "./locales.mjs";
import {
  PAGE_TRANSLATIONS,
  blogPostPath,
  blogTranslationGroups,
  buildTranslationIndex,
  hreflangLinks,
  normalizePath,
  pageKeyForPath,
  translationsFor,
} from "./translations.mjs";
import { parseFrontmatter, readBlogEntries } from "./contentScan.mjs";
import {
  blogCampaignToken,
  blogCampaignUrl,
  seoCampaignUrl,
  siteAppStoreUrl,
  SITE_APP_STORE_URL,
} from "../utils/appStoreCampaign.mjs";
import { CARD_CHROME, TOPICS_BY_LOCALE, planInlineCta, topicFor } from "../utils/blogCta.mjs";

const SITE = "https://event-stories.12f.dk";

test("locales: English is the root, the others are prefixes", () => {
  assert.equal(DEFAULT_LOCALE, "en");
  assert.deepEqual([...LOCALES], ["en", "pt-br", "fr", "de"]);
  assert.equal(LOCALE_META["pt-br"].hreflang, "pt-BR");
  assert.equal(LOCALE_META["pt-br"].ogLocale, "pt_BR");
  assert.equal(LOCALE_META.fr.storefront, "fr");
  assert.equal(LOCALE_META.de.storefront, "de");
  assert.equal(LOCALE_META["pt-br"].storefront, "br");
  assert.equal(LOCALE_META.en.storefront, null);
  assert.ok(isLocale("fr"));
  assert.ok(!isLocale("es"));
});

test("localeFromPath / stripLocale / localizePath round-trip", () => {
  assert.equal(localeFromPath("/"), "en");
  assert.equal(localeFromPath("/blog/x/"), "en");
  assert.equal(localeFromPath("/fr/"), "fr");
  assert.equal(localeFromPath("/pt-br/blog/x/"), "pt-br");
  assert.equal(localeFromPath("/de"), "de");
  // A path that merely starts with the letters of a locale is not one.
  assert.equal(localeFromPath("/french-toast/"), "en");
  assert.equal(localeFromPath("/en/"), "en");

  assert.equal(stripLocale("/fr/"), "/");
  assert.equal(stripLocale("/fr"), "/");
  assert.equal(stripLocale("/pt-br/blog/x/"), "/blog/x/");
  assert.equal(stripLocale("/blog/x/"), "/blog/x/");

  assert.equal(localizePath("/", "fr"), "/fr/");
  assert.equal(localizePath("/blog/", "de"), "/de/blog/");
  assert.equal(localizePath("/blog/", "en"), "/blog/");
  assert.equal(localizePath("#faq", "fr"), "#faq");
  assert.equal(localizePath("https://x.dk/", "fr"), "https://x.dk/");
  assert.equal(homePath("pt-br"), "/pt-br/");
  for (const l of LOCALES) assert.equal(localeFromPath(localizePath("/tools/x/", l)), l);
});

test("blog entry slugs carry their locale in the folder", () => {
  assert.equal(entryLocale("rsvp-no-shows"), "en");
  assert.equal(entryLocale("fr/relances-rsvp"), "fr");
  assert.equal(entryLocale("pt-br/x"), "pt-br");
  assert.equal(entryLocale("fr"), "en"); // an English post called "fr"
  assert.equal(entryBaseSlug("fr/relances-rsvp"), "relances-rsvp");
  assert.equal(entryBaseSlug("rsvp-no-shows"), "rsvp-no-shows");
  assert.equal(blogPostPath("rsvp-no-shows"), "/blog/rsvp-no-shows/");
  assert.equal(blogPostPath("fr/relances-rsvp"), "/fr/blog/relances-rsvp/");
});

const POSTS = [
  { slug: "rsvp-no-shows" },
  { slug: "wedding-seating-chart" },
  { slug: "fr/relances-rsvp", translationOf: "rsvp-no-shows" },
  { slug: "de/rsvp-absagen", translationOf: "rsvp-no-shows" },
  { slug: "de/entwurf", translationOf: "wedding-seating-chart", draft: true },
];

test("blogTranslationGroups links translations to their English original", () => {
  const g = blogTranslationGroups(POSTS);
  assert.deepEqual(g["blog/rsvp-no-shows"], {
    en: "/blog/rsvp-no-shows/",
    fr: "/fr/blog/relances-rsvp/",
    de: "/de/blog/rsvp-absagen/",
  });
  // Drafts never count as a translation.
  assert.deepEqual(g["blog/wedding-seating-chart"], { en: "/blog/wedding-seating-chart/" });
  // The blog index exists in every locale with a published post.
  assert.deepEqual(g.blog, { en: "/blog/", fr: "/fr/blog/", de: "/de/blog/" });
});

test("blogTranslationGroups rejects typos and duplicates", () => {
  assert.throws(() => blogTranslationGroups([{ slug: "fr/x", translationOf: "nope" }]), /no English post/);
  assert.throws(
    () =>
      blogTranslationGroups([
        { slug: "a" },
        { slug: "fr/x", translationOf: "a" },
        { slug: "fr/y", translationOf: "a" },
      ]),
    /Two fr posts/,
  );
});

test("translationsFor works by key and by path, in LOCALES order", () => {
  const index = buildTranslationIndex(POSTS);
  const home = translationsFor(index, "home");
  assert.deepEqual(home.map((a) => a.locale), ["en", "pt-br", "fr", "de"]);
  assert.deepEqual(translationsFor(index, "/fr/"), home);
  assert.deepEqual(translationsFor(index, "/fr"), home);
  assert.equal(pageKeyForPath(index, "/de/blog/rsvp-absagen/"), "blog/rsvp-no-shows");
  assert.deepEqual(
    translationsFor(index, "/blog/rsvp-no-shows/").map((a) => a.locale),
    ["en", "fr", "de"],
  );
  // Untranslated and unknown pages.
  assert.equal(translationsFor(index, "/blog/wedding-seating-chart/").length, 1);
  assert.deepEqual(translationsFor(index, "/privacy-policy/"), []);
});

test("hreflang links are reciprocal and end with x-default → English", () => {
  const index = buildTranslationIndex(POSTS);
  for (const key of ["home", "blog/rsvp-no-shows", "blog", "tools/party-food-calculator"]) {
    const set = translationsFor(index, key);
    const expected = hreflangLinks(index, key, SITE);
    assert.equal(expected.at(-1).hreflang, "x-default");
    assert.equal(expected.at(-1).href, new URL(set.find((s) => s.locale === "en").path, SITE).href);
    // Every member of the set emits exactly the same list (reciprocity).
    for (const { path: p } of set) assert.deepEqual(hreflangLinks(index, p, SITE), expected);
  }
  assert.deepEqual(hreflangLinks(index, "/blog/wedding-seating-chart/", SITE), []);
  assert.deepEqual(hreflangLinks(index, "/tools/catering-tray-calculator/", SITE), []);
  assert.deepEqual(
    hreflangLinks(index, "/fr/", SITE).map((l) => l.hreflang),
    ["en", "pt-BR", "fr", "de", "x-default"],
  );
});

test("PAGE_TRANSLATIONS paths are normalized and match their locale", () => {
  for (const [key, paths] of Object.entries(PAGE_TRANSLATIONS)) {
    for (const [locale, p] of Object.entries(paths)) {
      assert.ok(isLocale(locale), `${key}: ${locale}`);
      assert.equal(normalizePath(p), p, `${key}/${locale} must end with /`);
      assert.equal(localeFromPath(p), locale, `${key}/${locale} must live under its prefix`);
    }
  }
});

test("readBlogEntries reads locale folders and frontmatter", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "blog-"));
  fs.writeFileSync(path.join(dir, "a.md"), "---\ntitle: A\npublishDate: 2026-01-02\n---\nbody\n");
  fs.mkdirSync(path.join(dir, "fr"));
  fs.writeFileSync(
    path.join(dir, "fr", "b.md"),
    "---\ntitle: B\ntranslationOf: \"a\"\npublishDate: 2026-02-03\nupdatedDate: '2026-03-04'\ndraft: false\n---\n",
  );
  fs.mkdirSync(path.join(dir, "es"));
  fs.writeFileSync(path.join(dir, "es", "c.md"), "---\ntitle: C\n---\n");
  const entries = readBlogEntries(dir);
  assert.deepEqual(
    entries.map((e) => [e.slug, e.locale, e.translationOf, e.updatedDate ?? e.publishDate]),
    [
      ["a", "en", undefined, "2026-01-02"],
      ["fr/b", "fr", "a", "2026-03-04"],
    ],
  );
  assert.equal(parseFrontmatter("---\ndraft: true\n---\n").draft, true);
});

test("readBlogEntries skips _ files and honours a frontmatter slug, like Astro", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "blog-"));
  fs.writeFileSync(path.join(dir, "a.md"), "---\ntitle: A\n---\n");
  fs.writeFileSync(path.join(dir, "_draft.md"), "---\ntitle: Draft\n---\n");
  fs.writeFileSync(path.join(dir, "old-name.md"), "---\ntitle: X\nslug: new-name\nrelatedSlugs: [a]\n---\n");
  fs.mkdirSync(path.join(dir, "fr"));
  fs.writeFileSync(path.join(dir, "fr", "_brouillon.md"), "---\ntitle: B\n---\n");
  fs.writeFileSync(path.join(dir, "fr", "nom.md"), "---\ntitle: C\nslug: \"fr/autre-nom\"\ntranslationOf: a\n---\n");
  // A slug override without the locale folder makes the post English (Astro's rule).
  fs.writeFileSync(path.join(dir, "fr", "sans.md"), "---\ntitle: D\nslug: sans-dossier\n---\n");
  const entries = readBlogEntries(dir);
  assert.deepEqual(
    entries.map((e) => [e.slug, e.locale]).sort(),
    [
      ["a", "en"],
      ["fr/autre-nom", "fr"],
      ["new-name", "en"],
      ["sans-dossier", "en"],
    ],
  );
  assert.equal(buildTranslationIndex(entries).byKey["blog/a"].fr, "/fr/blog/autre-nom/");
});

test("the real blog folder builds a valid index", () => {
  const entries = readBlogEntries();
  assert.ok(entries.length > 0);
  const index = buildTranslationIndex(entries);
  for (const e of entries.filter((e) => e.locale === "en" && !e.draft)) {
    assert.ok(index.byKey[`blog/${e.slug}`], e.slug);
  }
});

test("App Store links: English unchanged, translations on their storefront", () => {
  assert.equal(siteAppStoreUrl("en"), SITE_APP_STORE_URL);
  assert.equal(
    siteAppStoreUrl("pt-br"),
    "https://apps.apple.com/br/app/id6755695151?ct=site-event-stories-pt-br&mt=8",
  );
  assert.equal(siteAppStoreUrl("fr"), "https://apps.apple.com/fr/app/id6755695151?ct=site-event-stories-fr&mt=8");
  assert.equal(siteAppStoreUrl("de"), "https://apps.apple.com/de/app/id6755695151?ct=site-event-stories-de&mt=8");
  assert.equal(blogCampaignUrl("rsvp-no-shows"), "https://apps.apple.com/app/id6755695151?ct=blog-rsvp-no-shows&mt=8");
  assert.equal(blogCampaignToken("fr/relances-rsvp"), "blog-fr-relances-rsvp");
  assert.equal(
    blogCampaignUrl("fr/relances-rsvp"),
    "https://apps.apple.com/fr/app/id6755695151?ct=blog-fr-relances-rsvp&mt=8",
  );
  assert.equal(
    seoCampaignUrl("de/tools/party-essen-rechner"),
    "https://apps.apple.com/de/app/id6755695151?ct=seo-de-tools-party-essen-rechner&mt=8",
  );
  assert.equal(
    seoCampaignUrl("tools/party-food-calculator"),
    "https://apps.apple.com/app/id6755695151?ct=seo-tools-party-food-calculator&mt=8",
  );
});

test("blog CTA copy exists for every locale and topic", () => {
  for (const l of LOCALES) {
    assert.ok(CARD_CHROME[l], l);
    for (const topic of ["wedding", "budget", "food", "guests", "general"]) {
      const c = TOPICS_BY_LOCALE[l][topic];
      assert.ok(c.label && c.inline && c.end, `${l}/${topic}`);
      assert.notEqual(c.inline, c.end);
    }
  }
  // English topic picking is unchanged; translated words only count for translations.
  assert.equal(topicFor({ slug: "orcamento-casamento", locale: "pt-br" }), "budget");
  assert.equal(topicFor({ slug: "orcamento-casamento" }), "general");
  assert.equal(topicFor({ slug: "plan-de-table", tags: ["mariage"], locale: "fr" }), "guests");
  assert.equal(topicFor({ slug: "hochzeit-planen", locale: "de" }), "wedding");
});

test("planInlineCta skips translated FAQ/sources headings", () => {
  const s = (heading, words, mentions = 0) => ({ heading, words, mentions });
  const sections = [s("", 100), s("Um", 200), s("Dois", 200), s("Três", 200), s("Perguntas frequentes", 300, 1), s("Fontes", 50)];
  // Read as English, the FAQ looks like a mid-article section with a mention…
  assert.deepEqual(
    [planInlineCta({ sections, proseMentions: 1, frontmatter: {} })].map((p) => [p.mode, p.section])[0],
    ["upgrade", 4],
  );
  // …read as Portuguese it is the FAQ, so the card goes mid-article instead.
  const pt = planInlineCta({ sections, proseMentions: 1, frontmatter: {}, locale: "pt-br" });
  assert.equal(pt.mode, "insert");
  assert.ok(pt.section >= 2 && pt.section <= 3, pt.reason);
});
