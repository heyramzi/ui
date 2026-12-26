#!/usr/bin/env node
/* Records approvals Ramzi gives in chat, so the workbench shows them in any browser. Each is tied to
 * the code as it is now, and lapses when that code changes. */

//   node site/scripts/approve.ts button toggle    approve these as they stand

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Atlas } from "../src/lib/workbench/types.ts";
import { SITE } from "./component-api/source.ts";

const DIR = join(SITE, "src/lib/workbench");
const OUT = join(DIR, "approved.json");
const atlas = JSON.parse(readFileSync(join(DIR, "atlas.json"), "utf8")) as Atlas;
const hashes = new Map(atlas.items.map((item) => [item.slug, item.hash]));
const approved = JSON.parse(readFileSync(OUT, "utf8")) as Record<string, string>;

const slugs = process.argv.slice(2);
const unknown = slugs.filter((slug) => !hashes.has(slug));
if (!slugs.length || unknown.length) {
  console.error(unknown.length ? `no such component: ${unknown.join(", ")}` : "name a component");
  process.exit(1);
}
for (const slug of slugs) approved[slug] = hashes.get(slug) ?? "";
const sorted = Object.fromEntries(Object.entries(approved).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(OUT, `${JSON.stringify(sorted, null, 2)}\n`);
console.log(`approved ${slugs.length}, ${Object.keys(sorted).length} in all`);
