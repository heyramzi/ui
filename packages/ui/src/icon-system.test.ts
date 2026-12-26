import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { parse } from "svelte/compiler";
import { describe, expect, it } from "vite-plus/test";
import { ICON_MEANINGS, ICON_SIZES } from "#src/icons/icon-system.js";

/** These draw another product's own icons, or a picture. */
const DRAWINGS = ["ai/chat-window/", "canvas/"];

const root = workspaceRoot();
const files = [join(root, "packages", "ui", "src"), join(root, "site", "src")]
  .flatMap(sources)
  .filter((file) => !DRAWINGS.some((dir) => file.includes(`packages/ui/src/${dir}`)));

const keep = new Map<string, string>(
  ICON_MEANINGS.flatMap((row) =>
    ("insteadOf" in row ? [...row.insteadOf] : []).map((twin) => [twin, row.glyph] as const),
  ),
);
const sizes = new Map<number, string>(ICON_SIZES.map(({ px, weight }) => [px, weight]));

/** The runner's cwd is the workspace root or the package; find the workspace. */
function workspaceRoot(): string {
  let dir = process.cwd();
  while (!existsSync(join(dir, "packages", "ui", "src"))) {
    if (dirname(dir) === dir) throw new Error("workspace root not found");
    dir = dirname(dir);
  }
  return dir;
}

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sources(path);
    return /(?<!\.test)\.(svelte|ts)$/.test(entry.name) ? [path] : [];
  });
}

/** Local name to Phosphor name, for each glyph a file imports. */
function glyphs(source: string): Map<string, string> {
  const found = new Map<string, string>();
  for (const [, list] of source.matchAll(
    /import\s+\{([^}]*)\}\s+from\s+["']phosphor-svelte["']/g,
  )) {
    for (const part of list.split(",")) {
      const [name, local = name] = part.trim().split(/\s+as\s+/);
      if (name && !name.startsWith("type ")) found.set(local, name.replace(/Icon$/, ""));
    }
  }
  for (const [, local, name] of source.matchAll(
    /import\s+(\w+)\s+from\s+["']phosphor-svelte\/lib\/(\w+)["']/g,
  )) {
    found.set(local, name.replace(/Icon$/, ""));
  }
  return found;
}

type Attribute = { name?: string; start: number; end: number };
type Use = { name: string; line: number; attribute: (name: string) => string };

/** Every icon a template draws: a Phosphor glyph, or a glyph passed in as `icon`. */
function uses(source: string, names: Map<string, string>): Use[] {
  const found: Use[] = [];
  const visit = (value: unknown): void => {
    if (!value || typeof value !== "object") return;
    if (Array.isArray(value)) return value.forEach(visit);
    const node = value as {
      type?: string;
      name?: string;
      start: number;
      attributes?: Attribute[];
    };
    if (node.type === "Component" && node.name) {
      if (names.has(node.name) || /(^|\.)[iI]con$/.test(node.name)) {
        found.push({
          name: node.name,
          line: source.slice(0, node.start).split("\n").length,
          attribute: (name) => {
            const match = node.attributes?.find((item) => item.name === name);
            return match ? source.slice(match.start, match.end) : "";
          },
        });
      }
    }
    for (const [key, child] of Object.entries(node)) {
      if (key !== "metadata" && key !== "parent") visit(child);
    }
  };
  visit(parse(source, { modern: true }).fragment);
  return found;
}

/** Pixels an icon asks for itself. An icon that asks for none takes its container's size. */
function pixels(use: Use): number[] {
  const own = [...use.attribute("size").matchAll(/\b\d+(?:\.\d+)?\b/g)].map(Number);
  const classes = [...use.attribute("class").matchAll(/(?<![\w\]:.-])size-(\d+(?:\.\d+)?)\b/g)];
  return [...own, ...classes.map(([, step]) => Number(step) * 4)];
}

function check(rule: (use: Use, glyph: string | undefined) => string | false | undefined) {
  return files
    .filter((file) => file.endsWith(".svelte"))
    .flatMap((file) => {
      const source = readFileSync(file, "utf8");
      const names = glyphs(source);
      return uses(source, names).flatMap((use) => {
        const fault = rule(use, names.get(use.name));
        return fault ? [`${relative(root, file)}:${use.line} <${use.name}> ${fault}`] : [];
      });
    });
}

describe("the icon system", () => {
  it("keeps one glyph per meaning", () => {
    const twins = files.flatMap((file) =>
      [...glyphs(readFileSync(file, "utf8")).values()]
        .filter((name) => keep.has(name))
        .map((name) => `${relative(root, file)}: ${name}, use ${keep.get(name)}`),
    );
    expect(twins).toEqual([]);
  });

  it("never lists a kept glyph as a twin", () => {
    const kept = ICON_MEANINGS.map(({ glyph }) => glyph);
    expect(new Set(kept).size).toBe(kept.length);
    expect(kept.filter((glyph) => keep.has(glyph))).toEqual([]);
  });

  it("draws at a size on the scale", () => {
    // A filled Circle is a dot, so it takes the dot's size.
    const off = check((use, glyph) => {
      const wrong = pixels(use).filter((px) => !sizes.has(px));
      return glyph !== "Circle" && wrong.length > 0 && `${wrong.join(", ")}px`;
    });
    expect(off).toEqual([]);
  });

  it("draws in regular, bold or fill, and never regular at 12px", () => {
    const off = check((use) => {
      const weight = use.attribute("weight");
      if (/thin|light|duotone/.test(weight)) return weight;
      return pixels(use).includes(12) && !/bold|fill|\{/.test(weight) && "12px needs bold";
    });
    expect(off).toEqual([]);
  });
});
