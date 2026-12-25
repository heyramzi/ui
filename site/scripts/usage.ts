#!/usr/bin/env node
/* Counts the apps that use each component, for the workbench. An app is a repo checked out beside
 * this one that depends on the kit. Only the counts are written, never which app: this repo is public. */

//   node site/scripts/usage.ts            write site/src/lib/workbench/usage.json
//   node site/scripts/usage.ts --check    exit 1 when the committed JSON is stale
//   node site/scripts/usage.ts --list     print each component's count, unused first

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Atlas, AtlasItem } from "../src/lib/workbench/types.ts";
import { resolveImport, ROOT, SITE } from "./component-api/source.ts";

const OUT = join(SITE, "src/lib/workbench/usage.json");
const ATLAS = join(SITE, "src/lib/workbench/atlas.json");
const UI = join(ROOT, "packages/ui");
const NAME = "@heyramzi/ui";

// ========================= APPS

function git(dir: string, ...args: string[]): string {
  try {
    // A grep refuses untracked files while a machine's git config walks into submodules.
    const flags = ["-C", dir, "-c", "submodule.recurse=false"];
    return execFileSync("git", [...flags, ...args], { encoding: "utf8", maxBuffer: 1e9 });
  } catch (error) {
    // 1 is a grep with no match. Anything else would count every component as unused.
    if ((error as { status?: number }).status === 1) return "";
    throw error;
  }
}
const lines = (out: string) => out.split("\0").filter(Boolean);
/** A worktree answers with its main checkout's folder. */
const gitDir = (dir: string) =>
  git(dir, "rev-parse", "--path-format=absolute", "--git-common-dir").trim();

type Manifest = { name?: string } & Record<string, Record<string, string> | undefined>;
/** The names of a repo's packages that depend on the kit. */
const dependents = (repo: string) =>
  lines(git(repo, "ls-files", "-z", "--", "*package.json")).flatMap((path) => {
    const file = join(repo, path);
    if (!existsSync(file)) return [];
    const manifest = JSON.parse(readFileSync(file, "utf8")) as Manifest;
    const fields = ["dependencies", "devDependencies", "peerDependencies"];
    return fields.some((field) => manifest[field]?.[NAME]) ? [manifest.name ?? path] : [];
  });

/** Each app and its checkouts. A worktree is skipped, and a copy, which holds the same packages
 * under another remote, joins the app it copies. */
function findApps(): string[][] {
  if (!existsSync(join(ROOT, ".git"))) return [];
  const home = gitDir(ROOT);
  const beside = dirname(dirname(home));
  const apps = new Map<string, string[]>();
  for (const name of readdirSync(beside).toSorted()) {
    const repo = join(beside, name);
    const own = join(repo, ".git");
    if (name.startsWith(".") || own === home || !existsSync(own) || gitDir(repo) !== own) continue;
    const packages = dependents(repo).toSorted().join();
    if (packages) apps.set(packages, [...(apps.get(packages) ?? []), repo]);
  }
  return [...apps.values()];
}

// ========================= IMPORTS

/** `names` pairs what the target calls it with what this file calls it. */
type Link = { reexport: boolean; from: string; names: "*" | [string, string][] };

const STATEMENT =
  /(import|export)\s+(?:type\s+)?([^'";]*?)\s*from\s*["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']\s*\)|(?:^|[\s;}])@?import\s*(?:url\()?\s*["']([^"']+)["']/g;
const COMMENT = /<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm;

function namesIn(clause: string | undefined): Link["names"] {
  if (!clause || /^\*|,\s*\*/.test(clause)) return "*";
  const names = (/\{([\s\S]*)\}/.exec(clause)?.[1] ?? "")
    .split(",")
    .map((name) => name.trim().replace(/^type\s+/, ""))
    .filter(Boolean)
    .map((name): [string, string] => {
      const [from, as = from] = name.split(/\s+as\s+/);
      return [from, as];
    });
  const main = clause.replace(/\{[\s\S]*\}/, "").replaceAll(",", "");
  return main.trim() ? [...names, ["default", main.trim()]] : names;
}

const linksOf = (file: string): Link[] =>
  [...readFileSync(file, "utf8").replace(COMMENT, "").matchAll(STATEMENT)].map((m) => ({
    reexport: m[1] === "export",
    from: m[3] ?? m[4] ?? m[5],
    names: namesIn(m[2]),
  }));

const cache = new Map<string, Link[]>();
function kitLinks(file: string): Link[] {
  const links = cache.get(file) ?? linksOf(file);
  cache.set(file, links);
  return links;
}

// ========================= RESOLVE

const asFile = (path: string | null) =>
  path && statSync(path).isDirectory() ? resolveImport(path, "./index.ts") : path;

type Target = string | { svelte?: string; default?: string; types?: string };
const { exports } = JSON.parse(readFileSync(join(UI, "package.json"), "utf8")) as {
  exports: Record<string, Target>;
};
const patterns = Object.keys(exports).toSorted((a, b) => b.length - a.length);

/** `@heyramzi/ui/shadcn/button` to its source file, by the package's own exports. */
function entry(spec: string): string | undefined {
  const path = `.${spec.slice(NAME.length)}`;
  for (const pattern of patterns) {
    const [start, end] = pattern.split("*");
    const fits = end === undefined ? path === start : path.startsWith(start) && path.endsWith(end);
    if (!fits || path.length < start.length + (end?.length ?? 0)) continue;
    const goal = exports[pattern];
    const to = typeof goal === "string" ? goal : (goal.svelte ?? goal.default ?? goal.types);
    const middle = path.slice(start.length, path.length - (end?.length ?? 0));
    const file = to && resolveImport(join(UI, "package.json"), to.replaceAll("*", middle));
    if (file && !file.endsWith("package.json")) return asFile(file) ?? undefined;
  }
}

// ========================= REACH

/** Adds every kit file these names bring in. A file that re-exports passes on only what's asked. */
function reach(file: string, names: Link["names"], seen: Set<string>, reached: Set<string>) {
  const links = kitLinks(file);
  const barrel = links.some((link) => link.reexport);
  reached.add(file);
  for (const name of names === "*" ? ["*"] : names.map(([from]) => from)) {
    const key = barrel ? `${file}#${name}` : file;
    if (seen.has(key)) continue;
    seen.add(key);
    const passes = ([, as]: [string, string]) => barrel && as === name;
    const passed = links.some((link) => link.names !== "*" && link.names.some(passes));
    for (const link of links) {
      const target = asFile(resolveImport(file, link.from));
      if (!target) continue;
      if (passed) {
        const asked = link.names === "*" ? [] : link.names.filter(passes);
        if (asked.length) reach(target, asked, seen, reached);
      } else if (!link.reexport || name === "*") reach(target, link.names, seen, reached);
      else if (link.names === "*") reach(target, [[name, name]], seen, reached);
    }
  }
}

const CODE = ["*.svelte", "*.ts", "*.tsx", "*.js", "*.mjs", "*.css"];
const unresolved = new Set<string>();

/** The kit files an app reaches, repo-relative. */
function reachedBy(checkouts: string[]): Set<string> {
  const seen = new Set<string>();
  const reached = new Set<string>();
  for (const repo of checkouts) {
    for (const path of lines(git(repo, "grep", "-lzF", "--untracked", NAME, "--", ...CODE))) {
      if (/(^|\/)(dist|build|node_modules)\//.test(path)) continue;
      for (const { from, names } of linksOf(join(repo, path))) {
        if (from !== NAME && !from.startsWith(`${NAME}/`)) continue;
        const file = entry(from);
        if (file) reach(file, names, seen, reached);
        else unresolved.add(from);
      }
    }
  }
  return new Set([...reached].map((file) => file.slice(ROOT.length + 1)));
}

// ========================= COUNT

const { items } = JSON.parse(readFileSync(ATLAS, "utf8")) as Atlas;
const listings = new Map<string, number>();
for (const file of items.flatMap((item) => item.files))
  listings.set(file, (listings.get(file) ?? 0) + 1);

/** Whether an app that reaches these files uses the component. */
function uses(item: AtlasItem, reached: Set<string>): boolean {
  const [main] = item.files;
  const alone = (file: string) => listings.get(file) === 1;
  // A recipe (Date Picker) starts with another page's file, so it takes all of its parts together.
  if (!alone(main) && !dirname(main).endsWith(`/${item.slug}`))
    return item.files.every((file) => reached.has(file));
  // Toolbar's row is used and its shell isn't, so any part only this page has will do.
  const parts = item.files.filter((file) => file.endsWith(".svelte") && alone(file));
  return [main, ...parts].some((file) => reached.has(file));
}

const apps = findApps();
if (!apps.length) {
  console.log(`no repo beside this one uses ${NAME}, so usage.json stays as it is`);
  process.exit(0);
}
const reaches = apps.map(reachedBy);
const counts = items
  .filter((item) => item.layer !== "token")
  .map((item): [string, number] => [item.slug, reaches.filter((r) => uses(item, r)).length])
  .toSorted(([a], [b]) => a.localeCompare(b));

// ========================= MAIN

const json = `${JSON.stringify(Object.fromEntries(counts), null, 2)}\n`;
const unused = counts.filter(([, count]) => !count).length;
const arg = process.argv[2];

if (arg === "--check") {
  if (!existsSync(OUT) || readFileSync(OUT, "utf8") !== json) {
    console.error("usage.json is stale. Run: node site/scripts/usage.ts");
    process.exit(1);
  }
  console.log(`usage.json is current (${apps.length} apps)`);
} else if (arg === "--list") {
  for (const [slug, count] of counts.toSorted(([, a], [, b]) => a - b))
    console.log(`${count}\t${slug}`);
  for (const spec of unresolved) console.log(`?\t${spec} is no longer in the package`);
} else {
  writeFileSync(OUT, json);
  console.log(`wrote usage.json: ${apps.length} apps, ${unused} of ${counts.length} unused`);
}
