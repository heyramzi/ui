#!/usr/bin/env node
/* Counts the files we changed in each shadcn part, against the copy upstream ships. Import paths,
 * the icon swap, comments, class order and formatting don't count. */

//   node site/scripts/origin.ts            write site/src/lib/origin.json
//   node site/scripts/origin.ts --check    exit 1 when the committed JSON is stale
//   node site/scripts/origin.ts --list     print each part and its first difference per file

import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, join, posix } from "node:path";
import { fingerprint } from "../../packages/ui/scripts/lib/fingerprint.mjs";
import type { ShadcnPart } from "../src/lib/origin.ts";
import { ROOT, SITE, UI_SRC } from "./component-api/source.ts";
import { canonical, firstDifference } from "./origin/canonical.ts";

const OUT = join(SITE, "src/lib/origin.json");
const LOCAL = join(UI_SRC, "shadcn");
const UPSTREAM = join(ROOT, "packages/ui/.upstream/shadcn");
const LOCK = join(ROOT, "packages/ui/.upstream/shadcn.lock.json");

const lock = JSON.parse(readFileSync(LOCK, "utf8")) as {
  entries: Record<string, { raw?: Record<string, string> }>;
};

/** Every file under a folder, as paths relative to it. */
const walk = (dir: string, base = ""): string[] =>
  readdirSync(join(dir, base), { withFileTypes: true }).flatMap((entry) => {
    const path = posix.join(base, entry.name);
    return entry.isDirectory() ? walk(dir, path) : [path];
  });

const ours = walk(LOCAL).filter((file) => file.includes("/") && !/\.test\./.test(file));

/** Our copy of an upstream file: the same path, or the one file of that name if we moved it. */
function localOf(target: string): string | undefined {
  if (ours.includes(target)) return target;
  const moved = ours.filter((file) => basename(file) === basename(target));
  return basename(target) !== "index.ts" && moved.length === 1 ? moved[0] : undefined;
}

// ========================= COMPARE

const parts = new Map<string, ShadcnPart>();
const notes = new Map<string, string[]>();
const note = (folder: string, text: string) =>
  notes.set(folder, [...(notes.get(folder) ?? []), text]);
function partOf(folder: string): ShadcnPart {
  const part = parts.get(folder) ?? { files: 0, changed: 0 };
  parts.set(folder, part);
  return part;
}

const known = new Set<string>();
for (const [name, { raw }] of Object.entries(lock.entries)) {
  const targets = raw ? Object.keys(raw) : walk(join(UPSTREAM, name));
  const homes = new Set(targets.flatMap((target) => localOf(target)?.split("/")[0] ?? []));
  const folder = homes.has(name) ? name : [...homes][0];
  if (!folder) throw new Error(`origin: "${name}" is in the lock and not in src/shadcn.`);
  const part = partOf(folder);
  if (raw) part.wrapped = true;

  for (const target of targets) {
    const file = localOf(target);
    // A part that lives in another one's folder (Bubble, in Message) shares its index.
    if (!file && folder !== name) continue;
    part.files++;
    if (!file) {
      part.changed++;
      note(folder, `- ${target}`);
      continue;
    }
    known.add(file);
    const local = readFileSync(join(LOCAL, file), "utf8");
    // A part wrapped in src/ui has no upstream copy, only the hashes the sync wrote.
    const difference = raw
      ? fingerprint(local) !== raw[target] && "edited since the last sync"
      : firstDifference(
          canonical(target, readFileSync(join(UPSTREAM, name, target), "utf8")),
          canonical(file, local),
        );
    if (!difference) continue;
    part.changed++;
    note(folder, `~ ${file}  ${difference}`);
  }
}
for (const file of ours) {
  if (known.has(file)) continue;
  const folder = file.split("/")[0];
  const part = partOf(folder);
  note(folder, `+ ${file}`);
  if (file.endsWith(".svelte")) part.added = [...(part.added ?? []), file].toSorted();
}

// ========================= MAIN

const sorted = [...parts].toSorted(([a], [b]) => a.localeCompare(b));
/** One part a line, spaced the way `vp fmt` leaves it, so formatting never makes it stale. */
const line = (part: ShadcnPart) =>
  JSON.stringify(part, null, 1).replace(/\[\s+/g, "[").replace(/\s+\]/g, "]").replace(/\s+/g, " ");
const json = `{\n${sorted.map(([name, part]) => `  "${name}": ${line(part)}`).join(",\n")}\n}\n`;
const arg = process.argv[2];

if (arg === "--check") {
  if (!existsSync(OUT) || readFileSync(OUT, "utf8") !== json) {
    console.error("origin.json is stale. Run: node site/scripts/origin.ts");
    process.exit(1);
  }
  console.log(`origin.json is current (${parts.size} shadcn folders)`);
} else if (arg === "--list") {
  for (const [name, part] of sorted) {
    console.log(`${name}: ${part.changed} of ${part.files} files changed`);
    for (const text of notes.get(name) ?? []) console.log(`    ${text}`);
  }
} else {
  writeFileSync(OUT, json);
  const edited = sorted.filter(([, part]) => part.changed).length;
  console.log(`wrote origin.json: ${parts.size - edited} folders as shipped, ${edited} edited`);
}
