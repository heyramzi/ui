import type { TransitionConfig } from "svelte/transition";
import { tokenMs } from "#src/lib/motion.js";

/*
 * Rows of a live list, animated by `list-row.css`. The bare div is what folds, and
 * the gap between rows is a margin inside it: `<li class="t-row" in:rowIn out:rowOut><div>...</div></li>`
 */

// Svelte skips both on first render. Leave them off a list that filters, pages or is virtualized:
// there a row comes and goes without anything being added or removed.

interface RowOptions {
  /** False makes this change instant. */
  live?: boolean;
}

export function rowIn(row: HTMLElement, { live = true }: RowOptions = {}): TransitionConfig {
  const duration = tokenMs(row, "--row-open", 0);
  if (!live || !duration) return { duration: 0 };
  row.dataset.row = "closed";
  void row.offsetHeight;
  row.dataset.row = "opening";
  return {
    duration,
    tick: (t) => {
      if (t === 1) delete row.dataset.row;
    },
  };
}

/** Holds the row in the page while the CSS fades and folds it. */
export function rowOut(row: HTMLElement, { live = true }: RowOptions = {}): TransitionConfig {
  if (!live) return { duration: 0 };
  return { duration: tokenMs(row, "--row-fade", 0) + tokenMs(row, "--row-fold", 0) };
}
