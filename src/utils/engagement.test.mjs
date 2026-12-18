import { test } from "node:test";
import assert from "node:assert/strict";
import {
  isAppStoreUrl,
  bucketCount,
  clip,
  ctaPlacement,
  linkArea,
  resultPayload,
  toolPath,
} from "./engagement.mjs";

const ORIGIN = "https://event-stories.12f.dk";

test("bucketCount never reports an exact headcount", () => {
  assert.equal(bucketCount(0), "0");
  assert.equal(bucketCount("abc"), "0");
  assert.equal(bucketCount(1), "1-10");
  assert.equal(bucketCount(10), "1-10");
  assert.equal(bucketCount(11), "11-20");
  assert.equal(bucketCount(50), "31-50");
  assert.equal(bucketCount(51), "51-75");
  assert.equal(bucketCount(300), "201-300");
  assert.equal(bucketCount(301), "300+");
});

test("resultPayload buckets counts and clips text", () => {
  assert.deepEqual(
    resultPayload("party-food-calculator", [
      ["guests", 26, "count"],
      ["style", "  buffet   meal ", "text"],
      ["", "ignored", "text"],
    ]),
    { tool: "party-food-calculator", guests: "21-30", style: "buffet meal" },
  );
});

test("clip trims to the limit", () => {
  assert.equal(clip("a".repeat(80)).length, 50);
  assert.equal(clip(null), "");
});

test("toolPath keeps only same-site tool and use-case pages", () => {
  assert.equal(toolPath("/tools/", ORIGIN), "/tools/");
  assert.equal(toolPath("/tools/party-food-calculator", ORIGIN), "/tools/party-food-calculator/");
  assert.equal(toolPath("/baby-shower-planner-app/#faq", ORIGIN), "/baby-shower-planner-app/");
  assert.equal(toolPath("/blog/rsvp-no-shows/", ORIGIN), null);
  assert.equal(toolPath("/weddings", ORIGIN), "/weddings/");
  assert.equal(toolPath("/parties/#birthdays", ORIGIN), "/parties/");
  assert.equal(toolPath("/parties/x/", ORIGIN), null);
  assert.equal(toolPath("/tools/party-timeline-generator/", ORIGIN), "/tools/party-timeline-generator/");
  assert.equal(toolPath("/fr/tools/calculateur-buffet", ORIGIN), "/fr/tools/calculateur-buffet/");
  assert.equal(toolPath("/pt-br/tools/", ORIGIN), "/pt-br/tools/");
  assert.equal(toolPath("/fr/blog/x/", ORIGIN), null);
  assert.equal(toolPath("https://example.com/tools/", ORIGIN), null);
  assert.equal(toolPath("javascript:alert(1)", ORIGIN), null);
});

test("linkArea reads the nearest landmark", () => {
  const el = (match) => ({ closest: (s) => (s === match ? {} : null) });
  assert.equal(linkArea(el("footer")), "footer");
  assert.equal(linkArea(el("nav")), "nav");
  assert.equal(linkArea(el("[data-cta-id]")), "cta");
  assert.equal(linkArea(el("none")), "content");
  assert.equal(linkArea(null), "content");
});

test("ctaPlacement reads the slot from the CTA id", () => {
  assert.equal(ctaPlacement("seo-cta-tools-party-food-calculator-result"), "result");
  assert.equal(ctaPlacement("seo-cta-tools-top"), "top");
  assert.equal(ctaPlacement("blog-cta-end-rsvp-no-shows"), "end");
  assert.equal(ctaPlacement("blog-inline-cta-rsvp-no-shows"), "inline");
  // A post slug ending in a slot name must not override the blog prefix.
  assert.equal(ctaPlacement("blog-inline-cta-party-weekend-end"), "inline");
  assert.equal(ctaPlacement("blog-cta-end-guest-list-top"), "end");
  assert.equal(ctaPlacement(undefined), "other");
});

test("isAppStoreUrl matches only the App Store origins", () => {
  assert.equal(isAppStoreUrl("https://apps.apple.com/app/id6755695151?ct=x&mt=8"), true);
  assert.equal(isAppStoreUrl("https://itunes.apple.com/app/id1"), true);
  assert.equal(isAppStoreUrl("https://apps.apple.com.evil.example/x"), false);
  assert.equal(isAppStoreUrl("http://apps.apple.com/app/id1"), false);
  assert.equal(isAppStoreUrl("/tools/"), false);
  assert.equal(isAppStoreUrl(undefined), false);
});
