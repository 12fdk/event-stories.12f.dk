import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { htmlProblem, stripNul } from "./clean-html.mjs";

const enc = (s) => new TextEncoder().encode(s);
const dec = (b) => new TextDecoder().decode(b);

test("stripNul removes NUL bytes and keeps multi-byte characters", () => {
  const { bytes, removed } = stripNul(enc("suivez de pr\0ès \0\0– fin"));
  assert.equal(removed, 3);
  assert.equal(dec(bytes), "suivez de près – fin");
  assert.equal(htmlProblem(bytes), null);
});

test("stripNul leaves clean bytes untouched", () => {
  const input = enc("<p>Ça marche, für 20 Gäste, festa de aniversário</p>");
  const { bytes, removed } = stripNul(input);
  assert.equal(removed, 0);
  assert.equal(bytes, input);
});

test("htmlProblem flags NUL, U+FFFD and invalid UTF-8", () => {
  assert.match(htmlProblem(enc("a\0b")), /NUL/);
  assert.match(htmlProblem(enc("a�b")), /U\+FFFD/);
  assert.equal(htmlProblem(new Uint8Array([0x61, 0xc3])), "invalid UTF-8");
});

// After a build, no HTML in dist/ may contain NUL. The build hook already
// fails on it; this also catches a dist/ built without the hook.
test(
  "built HTML in dist/ has no NUL bytes",
  { skip: !existsSync("dist") && "no dist/ (run the build first)" },
  () => {
    const walk = (dir) =>
      readdirSync(dir).flatMap((name) => {
        const p = join(dir, name);
        return statSync(p).isDirectory() ? walk(p) : p.endsWith(".html") ? [p] : [];
      });
    const bad = walk("dist").filter((f) => readFileSync(f).includes(0));
    assert.deepEqual(bad, []);
  },
);
