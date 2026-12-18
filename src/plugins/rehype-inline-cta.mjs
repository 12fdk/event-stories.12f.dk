import { APP_ID, blogCampaignUrl } from "../utils/appStoreCampaign.mjs";
import { CARD_CHROME, planInlineCta, topicFor, topicsFor } from "../utils/blogCta.mjs";
import { DEFAULT_LOCALE, isLocale } from "../i18n/locales.mjs";

/**
 * Mid-article App Store CTA for blog posts.
 *
 * Posts are plain Markdown, so a component cannot be dropped into them by
 * hand. This plugin finds the right spot from the post's own structure (see
 * planInlineCta in src/utils/blogCta.mjs for the rule and the mention budget)
 * and renders a quiet card there:
 *
 *   small label · one sentence · "Get the app" button
 *
 * The card and any upgraded prose link carry the blog CTA event name with the
 * Umami `appstore-click` with placement `blog-inline` (the card) or
 * `blog-text` (plain links in the body) and `page` = the post slug; the
 * end-of-post box uses placement `blog-end`.
 * This site had no blog CTAs before (the tracker loads with no custom event
 * names in use), so these names introduce the same convention the sister
 * 12f blogs use.
 */

const text = (node) =>
  node.type === "text"
    ? node.value
    : (node.children ?? []).map(text).join("");

/**
 * True for a link to Event Stories on the App Store. Other App Store links
 * (a competitor, a tool a post recommends) are left exactly as written.
 */
const isOurAppLink = (node) => {
  const href = String(node.properties?.href ?? "");
  return node.tagName === "a" && href.includes("apps.apple.com") && href.includes(`id${APP_ID}`);
};

const hasAppLink = (node) =>
  node.type === "element" &&
  (isOurAppLink(node) || (node.children ?? []).some(hasAppLink));

// A paragraph ending in a colon introduces a list; turning it into a card
// would orphan the list, so it is skipped.
const isMention = (node) =>
  node.type === "element" &&
  node.tagName === "p" &&
  !/:\s*$/.test(text(node)) &&
  (/Event Stories/.test(text(node)) || hasAppLink(node));

const words = (node) => text(node).split(/\s+/).filter(Boolean).length;

/**
 * Tracking attributes for an App Store link on a post. Every store tap on
 * the site is `appstore-click`; `placement` says which surface it was and
 * `page` which post (see docs/umami-events.md).
 */
function track(slug, placement = "blog-inline") {
  return {
    dataUmamiEvent: "appstore-click",
    dataUmamiEventPlacement: placement,
    ...(slug ? { dataUmamiEventPage: slug } : {}),
  };
}

/** Point every App Store link on this post at its `blog-<slug>` campaign. */
function retagAppStoreLinks(node, slug) {
  if (!node || typeof node !== "object") return;
  if (node.type === "element" && isOurAppLink(node)) {
    node.properties.href = blogCampaignUrl(slug, {
      preservePtFrom: String(node.properties.href),
    });
    // A plain text link in the post body. Links that become part of the
    // inline card are re-stamped as blog-inline later (stampLinks).
    if (!node.properties.dataUmamiEvent) {
      Object.assign(node.properties, track(slug, "blog-text"));
    }
  }
  (node.children ?? []).forEach((child) => retagAppStoreLinks(child, slug));
}

/** Stamp the tracking attributes onto App Store links inside a paragraph. */
function stampLinks(node, slug) {
  if (node.type !== "element") return;
  if (isOurAppLink(node)) {
    Object.assign(node.properties, track(slug));
  }
  (node.children ?? []).forEach((c) => stampLinks(c, slug));
}

const el = (tagName, properties, children = []) => ({
  type: "element",
  tagName,
  properties,
  children,
});
const t = (value) => ({ type: "text", value });

function card({ label, paragraph, slug, locale = DEFAULT_LOCALE }) {
  const chrome = CARD_CHROME[locale] ?? CARD_CHROME[DEFAULT_LOCALE];
  return el(
    "aside",
    {
      className: [
        "blog-inline-cta",
        "not-prose",
        "my-10",
        "rounded-box",
        "border",
        "border-base-300",
        "bg-base-200/60",
        "p-6",
        "sm:p-7",
      ],
      dataCtaId: slug ? `blog-inline-cta-${slug.replace(/\//g, "-")}` : "blog-inline-cta",
      ariaLabel: chrome.aria,
    },
    [
      el("p", { className: ["mb-2", "text-sm", "font-semibold", "uppercase", "tracking-wide", "text-base-content/50"] }, [t(label)]),
      { ...paragraph, properties: { ...(paragraph.properties ?? {}), className: ["mb-5", "text-base", "text-base-content/80"] } },
      el("div", { className: ["flex", "flex-wrap", "items-center", "gap-x-4", "gap-y-2"] }, [
        el(
          "a",
          {
            href: blogCampaignUrl(slug),
            target: "_blank",
            rel: "noopener",
            className: ["btn", "btn-primary", "normal-case"],
            ...track(slug),
          },
          [t(chrome.button)],
        ),
        el("span", { className: ["text-sm", "text-base-content/60"] }, [t(chrome.meta)]),
      ]),
    ],
  );
}

export function rehypeInlineCta() {
  return (tree, file) => {
    const fm = file.data?.astro?.frontmatter;
    // Only blog posts: they are the only content with this frontmatter shape.
    if (!fm || !fm.keyword || !String(file.path ?? file.history?.[0] ?? "").includes("content/blog")) return;
    // Translated posts live in src/content/blog/<locale>/: their slug is the
    // entry slug `<locale>/<name>` (token blog-<locale>-<name>, local storefront).
    const parts = String(file.path ?? file.history?.[0] ?? "").split("/");
    const name = parts.pop().replace(/\.mdx?$/, "");
    const folder = parts.pop();
    const locale = folder !== DEFAULT_LOCALE && isLocale(folder) ? folder : DEFAULT_LOCALE;
    const slug = locale === DEFAULT_LOCALE ? name : `${locale}/${name}`;
    // Prose links and the inserted button share one campaign token per post.
    retagAppStoreLinks(tree, slug);

    // Group root children into H2 sections, as planInlineCta expects.
    const sections = [{ heading: "", words: 0, mentions: 0, start: 0, nodes: [] }];
    tree.children.forEach((node, idx) => {
      if (node.type === "element" && node.tagName === "h2") {
        sections.push({ heading: text(node).trim(), words: 0, mentions: 0, start: idx, nodes: [] });
        return;
      }
      const s = sections[sections.length - 1];
      s.nodes.push(idx);
      if (node.type === "element") {
        s.words += words(node);
        if (isMention(node)) s.mentions++;
      }
    });
    const proseMentions = (text(tree).match(/Event Stories/g) || []).length;
    const plan = planInlineCta({ sections, proseMentions, frontmatter: fm, locale });
    if (plan.mode === "none") return;

    const topic = topicsFor(locale)[topicFor({ slug, keyword: fm.keyword, tags: fm.tags, locale })];
    const section = sections[plan.section];

    if (plan.mode === "upgrade") {
      const idx = section.nodes.find((i) => isMention(tree.children[i]));
      if (idx === undefined) return;
      const paragraph = tree.children[idx];
      stampLinks(paragraph, slug);
      tree.children[idx] = card({ label: topic.label, paragraph, slug, locale });
      return;
    }

    // insert: after the last node of the chosen section, i.e. before the next H2.
    const after = section.nodes.length ? section.nodes[section.nodes.length - 1] : section.start;
    const sentence = fm.inlineCtaText || topic.inline;
    tree.children.splice(after + 1, 0, card({ label: topic.label, paragraph: el("p", {}, [t(sentence)]), slug, locale }));
  };
}

export default rehypeInlineCta;
