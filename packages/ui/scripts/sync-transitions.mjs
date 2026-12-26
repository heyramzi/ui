#!/usr/bin/env node
/*
 * Sync the free transitions.dev catalogue.
 */

/*
 * pnpm sync:transitions          fetch, vendor, report pnpm sync:transitions --check  fail if upstream moved (CI / pre-release)
 */

/*
 * Upstream ships every transition in one JSON with a `pro` flag.
 */

/*
 * Paid ones are dropped here and never vendored (Ramzi, 14 Sep 2026: "the pro effects we don't need them").
 */

/*
 * Every free one is hashed in the lockfile, and the first 32 also keep a pristine copy in `.upstream/transitions/`. PORTED maps each to the file under src/ that does the job. See ../src/animations/README.md.
 */

import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import {
  CHECK,
  fetchJson,
  githubHeadSha,
  readLock,
  removeDeep,
  report,
  writeFileDeep,
} from "#scripts/lib/sync-core.mjs";
import { sha256 } from "#scripts/lib/fingerprint.mjs";

const REPO = "Jakubantalik/transitions.dev";
const DATA = `https://raw.githubusercontent.com/${REPO}/main/scripts/transitions-data.json`;

const PKG = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const VENDOR = `${PKG}/.upstream/transitions`;
const LOCK = `${PKG}/.upstream/transitions.lock.json`;
const SRC = `${PKG}/src`;

/*
 * upstream slug -> the file under src/ that owns it.
 */

/*
 * Many of these name the component that owns the motion instead of a file in src/animations.
 */

/*
 * A slug absent from this map is reported as unported. The reasoning is in ../src/animations/README.md.
 */
const PORTED = {
  "card-resize": "animations/resize.css",
  "number-pop-in": "animations/digit-pop-in.css",
  "notification-badge": "ui/badge/badge.svelte",
  "text-states-swap": "animations/text-swap.css",
  "menu-dropdown": "animations/dropdown.css",
  "modal-open-close": "animations/modal.css",
  "panel-reveal": "shadcn/sheet/sheet-content.svelte",
  "page-side-by-side": "animations/page-side-by-side.css",
  "icon-swap": "effects/theme-toggle/ThemeToggle.svelte",
  "success-check": "animations/success-check.css",
  "avatar-group-hover": "animations/avatar-group-hover.css",
  "error-state-shake": "animations/input-shake.css",
  "input-clear-with-dissolve": "animations/input-clear-dissolve.css",
  "skeleton-loader-and-reveal": "shadcn/skeleton/skeleton.svelte",
  "texts-reveal": "effects/reveal/TextEffect.svelte",
  "tabs-sliding": "shadcn/tabs/tabs-list.svelte",
  "shimmer-text": "animations/shimmer-text.css",
  "tooltip-open-close": "shadcn/tooltip/tooltip-content.svelte",
  "3d-tilt": "animations/card-tilt.css",
  "dropdown-menu-morph": "animations/plus-menu-morph.css",
  accordion: "shadcn/accordion/accordion-content.svelte",
  "like-button": "animations/like-button.css",
  "learn-more-hover": "animations/learn-more-hover.css",
  "spinning-counter": "animations/spinning-counter.css",
  "thinking-states": "animations/thinking-states.css",
  "reasoning-stream": "ai/reasoning/ReasoningContent.svelte",
  "streaming-text": "effects/reveal/TextEffect.svelte",
  toggle: "shadcn/switch/switch.svelte",
  "checkbox-check": "shadcn/checkbox/checkbox.svelte",
  "toast-open-close": "shadcn/sonner/sonner.svelte",
  "banner-stacking": "shadcn/sonner/sonner.svelte",
  "matrix-dot-loader": "ai/loading-state/PixelLoader.svelte",
  "number-subtle-change": "animations/number-subtle-change.css",
  "list-row-enter-and-exit": "animations/list-row.css",
  "chip-add-and-remove": "components/chip/tag-chip.svelte",
  "table-sort-reorder": "components/data-table/glide-rows.ts",
  "to-do-reorder": "work/task-list.svelte",
  "button-press-and-hover": "tokens/primitives.css",
  "button-loading": "ui/button/button.svelte",
  "focus-ring": "tokens/base.css",
  radio: "shadcn/radio-group/radio-group-item.svelte",
  "magnetic-slider": "shadcn/slider/slider.svelte",
  "drawer-sheet": "animations/drawer.css",
  "progress-bar": "shadcn/progress/progress.svelte",
  spinner: "shadcn/spinner/spinner.svelte",
  pagination: "shadcn/pagination/pagination-content.svelte",
  "file-dropzone": "components/file-drop-zone/file-drop-zone.svelte",
  "rating-stars": "components/star-rating-input/star-rating-input.svelte",
  "copy-to-clipboard": "components/copy/copy-button.svelte",
};

/** Free upstream, and not ours on purpose. The reason lands in the lockfile. */
const DECLINED = {
  carousel: "The kit has no carousel component.",
  "floating-label": "Our fields keep their label above the box, where it stays readable.",
};

const catalogue = await fetchJson(DATA);
const free = catalogue.filter((t) => !t.pro);
const paid = catalogue.length - free.length;

const previous = (await readLock(LOCK))?.entries ?? {};
const entries = {};
const buckets = { added: [], changed: [], removed: [], unported: [] };
let unchanged = 0;

for (const { slug, name, css } of free) {
  const hash = sha256(css);
  entries[slug] = { name, sha256: hash, local: PORTED[slug] ?? null };
  if (DECLINED[slug]) entries[slug].declined = DECLINED[slug];

  if (!previous[slug]) buckets.added.push(`${slug}: ${name}`);
  else if (previous[slug].sha256 !== hash) buckets.changed.push(`${slug}: ${name}`);
  else unchanged++;

  if (DECLINED[slug]) {
    // Nothing owns it, and the lockfile says why.
  } else if (!PORTED[slug]) buckets.unported.push(`${slug}: nothing under src/ owns it`);
  else if (!existsSync(`${SRC}/${PORTED[slug]}`))
    buckets.unported.push(`${slug}: PORTED says ${PORTED[slug]}, which is missing`);

  // Only the copies already here are refreshed. This repo is public and upstream's licence bars
  // republishing the collection, so a new transition is tracked by its hash alone.
  if (!CHECK && existsSync(`${VENDOR}/${slug}.css`))
    await writeFileDeep(`${VENDOR}/${slug}.css`, css);
}

for (const slug of Object.keys(previous)) {
  if (entries[slug]) continue;
  buckets.removed.push(`${slug}: gone upstream or moved to pro`);
  if (!CHECK) await removeDeep(`${VENDOR}/${slug}.css`);
}

if (!CHECK) {
  await writeFileDeep(
    LOCK,
    `${JSON.stringify(
      {
        source: `https://github.com/${REPO}`,
        data: DATA,
        ref: await githubHeadSha(REPO),
        fetchedAt: new Date().toISOString().slice(0, 10),
        free: free.length,
        skippedPro: paid,
        entries,
      },
      null,
      "\t",
    )}\n`,
  );
}

process.exit(
  report({
    title: `transitions.dev: ${free.length} free`,
    buckets,
    unchanged,
    footer: `${paid} pro skipped`,
  }),
);
