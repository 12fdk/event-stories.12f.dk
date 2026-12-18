import { test } from "node:test";
import assert from "node:assert/strict";
import { rehypeInlineCta } from "./rehype-inline-cta.mjs";

const OURS = "https://apps.apple.com/dk/app/event-stories-party-planner/id6755695151";
const OTHER = "https://apps.apple.com/us/app/some-other-planner/id1234567890";

const link = (href, value) => ({
  type: "element",
  tagName: "a",
  properties: { href },
  children: [{ type: "text", value }],
});
const p = (...children) => ({ type: "element", tagName: "p", properties: {}, children });

function run(children) {
  const tree = { type: "root", children };
  const file = {
    path: "/site/src/content/blog/party-checklist.md",
    data: { astro: { frontmatter: { keyword: "party checklist", tags: [] } } },
  };
  rehypeInlineCta()(tree, file);
  return tree;
}

function links(node, out = []) {
  if (node.type === "element" && node.tagName === "a") out.push(node);
  (node.children ?? []).forEach((c) => links(c, out));
  return out;
}

test("an Event Stories App Store link gets the post's campaign and tracking", () => {
  const tree = run([p({ type: "text", value: "Try it: " }, link(OURS, "the app"))]);
  const a = links(tree).find((l) => l.children[0].value === "the app");
  assert.equal(a.properties.href, "https://apps.apple.com/app/id6755695151?ct=blog-party-checklist&mt=8");
  assert.equal(a.properties.dataUmamiEvent, "appstore-click");
  assert.equal(a.properties.dataUmamiEventPage, "party-checklist");
});

test("another app's App Store link is left alone", () => {
  const tree = run([p({ type: "text", value: "Compare with " }, link(OTHER, "a rival app"), { type: "text", value: "." })]);
  const a = links(tree).find((l) => l.children[0].value === "a rival app");
  assert.deepEqual(a.properties, { href: OTHER });
});
