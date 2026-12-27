#!/usr/bin/env node
/* Reads the kit's source and writes what the workbench shows about each component: its layer,
 * what it's built from, its motion and every place it breaks a DESIGN.md rule.
 *
 *   node site/scripts/atlas.ts            write site/src/lib/workbench/atlas.json
 *   node site/scripts/atlas.ts --check    exit 1 when the committed JSON is stale
 *   node site/scripts/atlas.ts --list     print the findings, worst first */

import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { componentSources } from "../src/lib/component-sources.ts";
import { sections } from "../src/lib/nav-sections.ts";
import type { Atlas, AtlasItem, Finding, Layer } from "../src/lib/workbench/types.ts";
import { LAYERS } from "../src/lib/workbench/types.ts";
import { findingsOf, motionOf, repeatedLooks } from "./atlas/rules.ts";
import { filesOf } from "./component-api/pages.ts";
import { resolveImport, ROOT, SITE, UI_SRC } from "./component-api/source.ts";

const OUT = join(SITE, "src/lib/workbench/atlas.json");
const rel = (file: string) => relative(ROOT, file);

// ========================= LAYERS

const TOKEN_PAGES = new Set(["colors", "theming", "motion", "icon", "sf-symbols"]);
/** DESIGN.md's table, by folder. */
const FOLDER_LAYER: Record<string, Layer> = {
  tokens: "token",
  animations: "token",
  icons: "token",
  brand: "token",
  shadcn: "atom",
  ui: "atom",
  effects: "atom",
  components: "molecule",
  status: "molecule",
  charts: "molecule",
  ai: "molecule",
  agents: "molecule",
  work: "organism",
  inbox: "organism",
  thread: "organism",
  triage: "organism",
  record: "organism",
  panel: "organism",
  editor: "organism",
  canvas: "organism",
  slides: "organism",
  onboarding: "organism",
};
/** Parts whose demo is a whole page of the site and not one of the component pages. */
const SHOWN_ON: [string, string][] = [
  ["src/record/", "/work/record"],
  ["src/work/docs/", "/work/docs"],
  ["src/work/detail/", "/work"],
  ["src/onboarding/", "/onboarding"],
  ["src/slides/", "/slides/presenter"],
];
/** A control that lives in a molecule folder. */
const CONTROLS = ["components/copy", "components/success-check"];
/** shadcn parts that arrange several controls or a block of content, so they're molecules. */
const GROUPS = [
  "alert",
  "attachment",
  "breadcrumb",
  "button-group",
  "card",
  "code-block",
  "empty",
  "field",
  "input-group",
  "item",
  "message",
  "message-scroller",
  "pagination",
  "table",
  "trace",
].map((name) => `shadcn/${name}`);
/** A whole surface that lives in a lower folder. */
const SURFACES = [
  "ai/chat-window",
  "charts/dashboard",
  "components/list-page",
  "components/docs",
  "shadcn/sidebar",
];

const WRAPPED = readdirSync(join(UI_SRC, "ui"), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => join(UI_SRC, "shadcn", entry.name, "/"));
/** shadcn's own file behind a part we wrap. It has no page: the wrapper's page stands for it. */
const isRaw = (file: string) => WRAPPED.some((folder) => file.startsWith(folder));

function layerOfFile(file: string): Layer | null {
  // A wrapper keeps the layer its shadcn part had.
  const path = relative(UI_SRC, file).replace(/^ui\//, "shadcn/");
  if (SURFACES.some((folder) => path.startsWith(`${folder}/`))) return "organism";
  if (CONTROLS.some((folder) => path.startsWith(`${folder}/`))) return "atom";
  if (GROUPS.some((folder) => path.startsWith(`${folder}/`))) return "molecule";
  return FOLDER_LAYER[path.split("/")[0]] ?? null;
}

// ========================= FILES

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return walk(path);
    return /\.(svelte|ts|css)$/.test(entry.name) && !/\.test\./.test(entry.name) ? [path] : [];
  });
}

const slugs = sections.flatMap((s) =>
  s.categories.flatMap((c) => c.items.filter((item): item is string => typeof item === "string")),
);

/** What a page is made of: its components, its listed sources and the sheets they import. */
function ownFiles(slug: string): string[] {
  const listed = (componentSources[slug] ?? []).map((path) => join(ROOT, path));
  const own = new Set([...listed, ...filesOf(slug)].filter((f) => existsSync(f)));
  for (const file of own) {
    for (const target of importsOf(file)) {
      if (dirname(target) === dirname(file) && !target.endsWith("/index.ts")) {
        if (!claimedBy.has(target)) own.add(target);
      }
    }
  }
  return [...own];
}

const cache = new Map<string, string[]>();
function importsOf(file: string): string[] {
  const cached = cache.get(file);
  if (cached) return cached;
  const source = readFileSync(file, "utf8");
  const specs = [...source.matchAll(/(?:from|import)\s*\(?\s*["']([^"']+)["']/g)].map((m) => m[1]);
  const found = specs
    .map((spec) => resolveImport(file, spec))
    .filter((path): path is string => !!path && statSync(path).isFile());
  cache.set(file, found);
  return found;
}

/** An index file stands for whatever it re-exports, so an import is followed through it. */
function reach(file: string, seen = new Set<string>()): string[] {
  if (seen.has(file)) return [];
  seen.add(file);
  return file.endsWith("/index.ts") ? importsOf(file).flatMap((f) => reach(f, seen)) : [file];
}

// ========================= WHERE THE MOTION COMES FROM

const LOCK = join(ROOT, "packages/ui/.upstream/transitions.lock.json");
const transitions = JSON.parse(readFileSync(LOCK, "utf8")).entries as Record<
  string,
  { local: string | null }
>;
/** `tokens/primitives.css` holds several, so its most used class is another one's. */
const CLASS_OF: Record<string, string> = { "button-press-and-hover": "t-press" };

/** The class a sheet's motion hangs on: the `.t-*` it names most. */
function classOf(slug: string, file: string): string | undefined {
  if (CLASS_OF[slug] || !file.endsWith(".css")) return CLASS_OF[slug];
  const count = new Map<string, number>();
  for (const [name] of readFileSync(file, "utf8").matchAll(/(?<=\.)t-[a-z-]+/g))
    count.set(name, (count.get(name) ?? 0) + 1);
  return [...count].toSorted(([, a], [, b]) => b - a)[0]?.[0];
}

const origins = Object.entries(transitions).flatMap(([slug, { local }]) => {
  // The focus ring is on every control, so a link to it on each page would say nothing.
  if (!local || slug === "focus-ring") return [];
  const file = join(UI_SRC, local);
  const name = classOf(slug, file);
  return [{ slug, file, uses: name && new RegExp(`(?<![\\w-])${name}(?![\\w-])`) }];
});

/** The transitions a part owns, imports or wears as a class. */
function motionFrom(files: string[]): string[] {
  const near = new Set(files.flatMap((file) => [file, ...importsOf(file)]));
  const text = [...near]
    .filter((file) => !file.startsWith(join(UI_SRC, "animations")))
    // A comment that names a class doesn't wear it.
    .map((file) =>
      readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|\/\/ .*/g, ""),
    );
  const stem = (file: string) => file.replace(/\.\w+$/, "");
  const stems = new Set([...near].map(stem));
  return origins
    .filter(({ file, uses }) =>
      file.startsWith(join(UI_SRC, "animations"))
        ? stems.has(stem(file)) || (uses && text.some((t) => uses.test(t)))
        : files.includes(file) || (uses && text.some((t) => uses.test(t))),
    )
    .map(({ slug }) => slug);
}

// ========================= BUILD

/** The page whose main file each file is, so a part two pages list belongs to one of them. */
const claimedBy = new Map<string, string>();
const named = (file: string, slug: string) => dirname(file).endsWith(`/${slug}`);
for (const own of [true, false]) {
  // A folder's own page claims its parts first: Combobox is listed before Popover and draws one.
  for (const slug of slugs) {
    const files = [...(componentSources[slug] ?? []).map((p) => join(ROOT, p)), ...filesOf(slug)];
    for (const file of files)
      if ((!own || named(file, slug)) && !claimedBy.has(file)) claimedBy.set(file, slug);
  }
}

function build(): Atlas {
  const files = new Map(slugs.map((slug) => [slug, ownFiles(slug)]));
  const owner = new Map(claimedBy);
  // A helper two pages share belongs to neither, so it draws no edge. The first carries its breaks.
  for (const [slug, own] of files)
    for (const file of own) if (!owner.has(file)) owner.set(file, slug);

  const uses = new Map<string, Set<string>>();
  for (const [slug, own] of files) {
    const set = new Set<string>();
    for (const file of own) {
      for (const target of importsOf(file).flatMap((f) => reach(f))) {
        const to = claimedBy.get(target);
        if (to && to !== slug && target.endsWith(".svelte")) set.add(to);
      }
      const from = claimedBy.get(file);
      if (from && from !== slug) set.add(from);
    }
    uses.set(slug, set);
  }

  const layers = new Map<string, Layer>();
  for (const slug of slugs) {
    const main = files.get(slug)?.[0];
    const layer = TOKEN_PAGES.has(slug) ? "token" : main && layerOfFile(main);
    if (!layer) throw new Error(`atlas: "${slug}" has no layer. Add its folder to FOLDER_LAYER.`);
    layers.set(slug, layer);
  }

  const looks = repeatedLooks(
    new Map(
      [...files].map(([slug, own]) => [
        slug,
        own.filter((f) => owner.get(f) === slug && !isRaw(f)),
      ]),
    ),
    rel,
  );

  const items = slugs.map((slug): AtlasItem => {
    const own = files.get(slug) ?? [];
    const mine = own.filter((f) => owner.get(f) === slug);
    const layer = layers.get(slug) ?? "atom";
    const text = own.map((f) => readFileSync(f, "utf8"));
    // A sync that moves the raw part moves what the page draws, so it asks for a new review.
    const raw = new Set(
      own
        .flatMap(importsOf)
        .flatMap((f) => reach(f))
        .filter(isRaw),
    );
    const drawn = [...text, ...[...raw].toSorted().map((f) => readFileSync(f, "utf8"))];
    const upward = mine.flatMap((file): Finding[] =>
      importsOf(file)
        .filter((target) => {
          const to = layerOfFile(target);
          const from = layerOfFile(file);
          return !!to && !!from && LAYERS.indexOf(to) > LAYERS.indexOf(from);
        })
        .map((target) => {
          const source = readFileSync(file, "utf8").split("\n");
          const name =
            target
              .replace(/\/index\.ts$/, "")
              .split("/")
              .pop() ?? "";
          const line = source.findIndex((l) => l.includes(name.replace(/\.(svelte|ts)$/, "")));
          return {
            rule: "layer-up",
            severity: "high",
            file: rel(file),
            line: line + 1,
            found: (source[line] ?? "").trim(),
            fix: `A ${layerOfFile(file)} can't build on a ${layerOfFile(target)}. Move the shared part down.`,
          };
        }),
    );
    return {
      slug,
      layer,
      hash: createHash("sha1").update(drawn.join("\0")).digest("hex").slice(0, 10),
      files: own.map(rel),
      lines: text.reduce((n, t) => n + t.split("\n").length, 0),
      uses: [...(uses.get(slug) ?? [])].sort(),
      usedBy: slugs.filter((other) => uses.get(other)?.has(slug)).sort(),
      motion: mine.flatMap((file) => motionOf(file, rel(file))),
      motionFrom: layer === "token" ? [] : motionFrom([...own, ...raw]),
      findings: [
        ...upward,
        // shadcn's own code isn't ours to fix, so only the wrapper is judged.
        ...mine
          .filter((file) => !isRaw(file))
          .flatMap((file) => findingsOf(file, rel(file), layerOfFile(file) ?? layer)),
        ...(looks.get(slug) ?? []),
      ],
    };
  });

  const covered = new Set([...files.values()].flat());
  const all = walk(UI_SRC);
  const importers = (file: string) =>
    [
      ...new Set(
        all
          .filter((f) => f !== file && !f.endsWith("/index.ts"))
          .filter((f) =>
            importsOf(f)
              .flatMap((t) => reach(t))
              .includes(file),
          )
          .map(rel),
      ),
    ].sort();
  const exported = new Set(all.filter((f) => f.endsWith("/index.ts")).flatMap((f) => importsOf(f)));
  const unlisted = all
    .filter((f) => f.endsWith(".svelte") && exported.has(f) && !covered.has(f) && !isRaw(f))
    .map((f) => ({
      file: rel(f),
      usedBy: importers(f),
      page: SHOWN_ON.find(([p]) => rel(f).includes(p))?.[1],
    }));
  return { items, unlisted };
}

// ========================= MAIN

const atlas = build();
const json = `${JSON.stringify(atlas)}\n`;
const arg = process.argv[2];

if (arg === "--check") {
  if (!existsSync(OUT) || readFileSync(OUT, "utf8") !== json) {
    console.error("atlas.json is stale. Run: node site/scripts/atlas.ts");
    process.exit(1);
  }
  console.log(`atlas.json is current (${atlas.items.length} components)`);
} else if (arg === "--list") {
  const rank = { high: 0, medium: 1, low: 2 };
  const rows = atlas.items.flatMap((i) => i.findings.map((f) => ({ ...f, slug: i.slug })));
  rows.sort((a, b) => rank[a.severity] - rank[b.severity] || a.rule.localeCompare(b.rule));
  for (const f of rows)
    console.log(`${f.severity}\t${f.rule}\t${f.slug}\t${f.file}:${f.line}\t${f.found}`);
  console.log(`${rows.length} findings, ${atlas.unlisted.length} exported files with no page`);
} else {
  writeFileSync(OUT, json);
  const count = atlas.items.reduce((n, i) => n + i.findings.length, 0);
  console.log(`wrote ${rel(OUT)}: ${atlas.items.length} components, ${count} findings`);
  // The same change can add a wrapper to a shadcn part, so origin.json follows.
  await import("./origin.ts");
}
