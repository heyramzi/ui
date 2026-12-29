/*
 * `./design` loads without the palette, so a palette name it reads with no default is an unset variable in the app:
 * the shadow drops, or the chart draws black.
 */

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vite-plus/test";

const src = dirname(fileURLToPath(import.meta.url));
const read = (file: string) =>
  readFileSync(join(src, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const defined = (css: string) => new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));

const design = read("tokens/design.css");
const palette = defined(read("tokens/palette.css"));

describe("design.css without the palette", () => {
  it.each(["tokens/craft.css", "tokens/primitives.css", "tokens/chart-series.css"])(
    "sets every palette colour %s reads with no fallback",
    (file) => {
      const css = read(file);
      const set = new Set([
        ...defined(css),
        ...defined(read("tokens/craft.css")),
        ...defined(design),
      ]);
      // Every shadcn app sets these itself, under `--foreground` or `--color-foreground`.
      const shadcn =
        /^--(color-)?(background|foreground|border|input|ring|primary|muted|destructive|card)(-foreground)?$/;
      const missing = [...css.matchAll(/var\((--[\w-]+)\)/g)]
        .map((m) => m[1])
        .filter((name) => palette.has(name) && !set.has(name) && !shadcn.test(name));
      expect([...new Set(missing)]).toEqual([]);
    },
  );

  it("gives way to the app's own value", () => {
    expect(design).toMatch(/@theme default static \{/);
  });
});
