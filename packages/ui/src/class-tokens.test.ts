/*
 * A missing space glues two classes into one Tailwind never matches: trace-line's pending state never dimmed (10 Nov 2026).
 */

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vite-plus/test";

const src = dirname(fileURLToPath(import.meta.url));

function sourceFiles(dir: string, ends = /\.svelte$/): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path, ends);
    return ends.test(entry.name) ? [path] : [];
  });
}

// A data-[...] or aria-[...] variant starts a class, so a letter or digit right before it is a lost space.
const GLUED = /[a-z0-9](?:data|aria)-\[/g;

describe("class strings", () => {
  it("never glue a variant onto the class before it", () => {
    const found = sourceFiles(src).flatMap((file) => {
      const source = readFileSync(file, "utf8");
      return [...source.matchAll(GLUED)].map((match) => {
        const line = source.slice(0, match.index).split("\n").length;
        return `${relative(src, file)}:${line}`;
      });
    });
    expect(found).toEqual([]);
  });

  // shadcn's own file under a wrapper keeps its own classes; ui/wrappers.test.ts holds what we draw.
  const isRaw = (file: string) =>
    /^shadcn\/[^/]+\//.test(relative(src, file)) &&
    existsSync(join(src, "ui", relative(src, file).split("/")[1]));

  // Keyframes restart from their first frame, so a popup closed mid-open jumped open first (TSK-4974).
  it("never open or close a surface on keyframes", () => {
    const found = sourceFiles(src).filter(
      (file) =>
        !isRaw(file) &&
        /(?:open|closed)\]?:animate-(?:in|out|accordion|collapsible)\b/.test(
          readFileSync(file, "utf8").replace(/drop:[^\s"]+/g, ""),
        ),
    );
    expect(found.map((file) => relative(src, file))).toEqual([]);
  });

  it("never fade a focus ring in", () => {
    const files = sourceFiles(src, /(?<!\.test)\.(?:svelte|ts)$/).filter((file) => !isRaw(file));
    const strings = files.flatMap((file) =>
      [...readFileSync(file, "utf8").matchAll(/"[^"]*"/g)].map((m) => [relative(src, file), m[0]]),
    );
    const found = strings.filter(
      ([, text]) =>
        /focus(?:-visible|-within)?:(?:shadow|ring)-/.test(text) &&
        /(?<![\w-])transition(?:-all|-shadow|-\[[^\]]*box-shadow[^\]]*\])?(?=[\s"])/.test(text),
    );
    expect(found.map(([file]) => file)).toEqual([]);
  });
});
