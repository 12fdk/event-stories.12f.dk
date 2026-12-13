/**
 * Astro integration: clean the built HTML (issue #86).
 *
 * React 18's renderToReadableStream (used by @astrojs/react 3.x for the
 * islands) sometimes writes NUL bytes (\x00) into the static HTML next to
 * multi-byte UTF-8 characters ("pr\x00ès", "\x00\x00–"). Where it lands moves
 * from build to build. Browsers drop NUL in text, but grep treats the files
 * as binary and validators and crawlers can complain. Upgrading means React 19
 * + @astrojs/react 4 + Astro 5, a much bigger change, so the build fixes the
 * output instead:
 *
 * 1. strip every \x00 from dist/**\/*.html;
 * 2. assert every HTML file is then valid UTF-8 with no NUL and no U+FFFD
 *    (a split multi-byte character), and fail the build if not.
 *
 * Pure helpers are exported for src/plugins/clean-html.test.mjs.
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Remove NUL bytes from a file's bytes.
 * @param {Uint8Array} bytes
 * @returns {{ bytes: Uint8Array, removed: number }}
 */
export function stripNul(bytes) {
  let removed = 0;
  for (const b of bytes) if (b === 0) removed += 1;
  if (!removed) return { bytes, removed };
  const out = new Uint8Array(bytes.length - removed);
  let i = 0;
  for (const b of bytes) if (b !== 0) out[i++] = b;
  return { bytes: out, removed };
}

/**
 * What is wrong with an HTML file's bytes, or null when it is clean:
 * not UTF-8, a NUL byte, or a U+FFFD replacement character.
 * @param {Uint8Array} bytes
 * @returns {string | null}
 */
export function htmlProblem(bytes) {
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return "invalid UTF-8";
  }
  const nul = text.indexOf("\0");
  if (nul !== -1) return `NUL byte near ${JSON.stringify(text.slice(Math.max(0, nul - 30), nul + 30))}`;
  const bad = text.indexOf("\uFFFD");
  if (bad !== -1) return `U+FFFD near ${JSON.stringify(text.slice(Math.max(0, bad - 30), bad + 30))}`;
  return null;
}

async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(path);
    else if (entry.isFile() && entry.name.endsWith(".html")) yield path;
  }
}

export default function cleanHtml() {
  return {
    name: "clean-html",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        let files = 0;
        let fixed = 0;
        let bytesRemoved = 0;
        const problems = [];
        for await (const file of htmlFiles(root)) {
          files += 1;
          const { bytes, removed } = stripNul(await readFile(file));
          if (removed) {
            await writeFile(file, bytes);
            fixed += 1;
            bytesRemoved += removed;
          }
          const problem = htmlProblem(await readFile(file));
          if (problem) problems.push(`${file.slice(root.length)}: ${problem}`);
        }
        if (fixed) logger.info(`removed ${bytesRemoved} NUL byte(s) from ${fixed} HTML file(s)`);
        if (problems.length) {
          throw new Error(`Corrupted HTML in the build:\n${problems.join("\n")}`);
        }
        logger.info(`${files} HTML files checked: UTF-8, no NUL, no U+FFFD`);
      },
    },
  };
}
