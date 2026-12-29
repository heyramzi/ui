import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vite-plus/test";
import { cn } from "#src/lib/utils.js";
import { badgeVariants } from "#src/ui/badge/index.js";
import { buttonVariants } from "#src/ui/button/index.js";

const here = import.meta.dirname;
const root = join(here, "../..");
const wrapped = readdirSync(here, { withFileTypes: true }).filter((entry) => entry.isDirectory());

const sourceOf = (dir: string) =>
  readdirSync(dir)
    .filter((file) => /\.(svelte|ts)$/.test(file) && !file.includes(".test."))
    .map((file) => readFileSync(join(dir, file), "utf8"))
    .join("\n");
const dropsIn = (source: string) => [...source.matchAll(/\bdrop:([^\s"'`]+)/g)].map((m) => m[1]);

describe("cn", () => {
  it("drops a class set before the marker and keeps one set after", () => {
    expect(cn("bg-muted px-2", "drop:bg-muted text-sm")).toBe("px-2 text-sm");
    expect(cn("bg-muted", "drop:bg-muted", "bg-muted")).toBe("bg-muted");
  });
});

// Safari before 16 and Chrome before 110 lack them, and `cn` runs in every component (3.21.0).
it("the shipped source calls no toSorted, toReversed or toSpliced", () => {
  const calls = ["ui", "video-review"].flatMap((name) => {
    const src = join(root, "..", name, "src");
    return readdirSync(src, { recursive: true, encoding: "utf8" })
      .filter((file) => /\.(svelte|ts)$/.test(file) && !/test/.test(file))
      .filter((file) =>
        /\.to(Sorted|Reversed|Spliced)\(/.test(readFileSync(join(src, file), "utf8")),
      );
  });
  expect(calls).toEqual([]);
});

describe("a wrapper", () => {
  it.each(wrapped.map((entry) => entry.name))(
    "%s wraps a raw part and is what apps get",
    (name) => {
      const { exports } = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
        exports: Record<string, { svelte?: string } | undefined>;
      };
      expect(existsSync(join(root, "src/shadcn", name, "index.ts"))).toBe(true);
      expect(exports[`./shadcn/${name}`]?.svelte).toBe(`./src/ui/${name}/index.ts`);
    },
  );

  it("never fades shadcn's focus ring in, nor keeps it", () => {
    const looks = [
      ...(["default", "outline", "ghost", "destructive", "text", "dashed"] as const).map(
        (variant) => buttonVariants({ variant }),
      ),
      ...(["default", "secondary", "outline", "destructive"] as const).map((variant) =>
        badgeVariants({ variant }),
      ),
    ];
    for (const look of looks) {
      expect(look).toContain("focus-visible:shadow-(--ring-focus)");
      expect(look).not.toMatch(/(?<!\S)(?:transition-\ball|(?:dark:)?focus-visible:ring-\S+)/);
      expect(look).not.toContain("drop:");
    }
  });

  // When shadcn renames a class, the old drop matches nothing and the new class shows through.
  it("drops only classes shadcn still sets", () => {
    const raw = new Map(
      wrapped.map(({ name }) => [name, sourceOf(join(root, "src/shadcn", name)).split(/[\s"'`]+/)]),
    );
    const stale = [
      ...wrapped.flatMap(({ name }) =>
        dropsIn(sourceOf(join(here, name))).filter((one) => !raw.get(name)?.includes(one)),
      ),
      ...dropsIn(sourceOf(here)).filter((one) => ![...raw.values()].flat().includes(one)),
    ];
    expect(stale).toEqual([]);
  });
});
