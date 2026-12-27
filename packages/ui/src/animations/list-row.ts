import type { TransitionConfig } from "svelte/transition";
import { tokenMs } from "#src/lib/motion.js";

/*
 * Rows of a live list, animated by `list-row.css`. The bare div is what folds, and
 * the gap between rows is a margin inside it or the list's `gap`: `<li class="t-row" in:rowIn out:rowOut><div>...</div></li>`
 */

// Svelte skips both on first render. Leave them off a list that filters, pages or is virtualized:
// there a row comes and goes without anything being added or removed.

interface RowOptions {
  /** False makes this change instant. */
  live?: boolean;
}

/** The list's own gap closes with the row, or the rows below would jump by it at the end. */
function holdGap(row: HTMLElement) {
  if (row.parentElement)
    row.style.setProperty("--row-gap", getComputedStyle(row.parentElement).rowGap);
}

/** Rows that have moved before. One of these coming in was on its way out. */
const moved = new WeakSet<HTMLElement>();

// WHY the order in both: a style read starts whatever is due to move. So a row says it's opening
// before its first read, and one leaving reads before it counts as gone, and a swap starts together.
export function rowIn(row: HTMLElement, { live = true }: RowOptions = {}): TransitionConfig {
  const back = moved.has(row);
  moved.add(row);
  row.dataset.row = back ? "opening" : "closed";
  const duration = live ? tokenMs(row, "--row-open", 0) : 0;
  if (!duration) {
    delete row.dataset.row;
    return { duration: 0 };
  }
  // A row that comes back opens from where it is.
  if (!back) {
    holdGap(row);
    void row.offsetHeight;
    row.dataset.row = "opening";
  }
  return {
    duration,
    tick: (t) => {
      if (t === 1) delete row.dataset.row;
    },
  };
}

/** Holds the row in the page while the CSS fades and folds it. */
export function rowOut(row: HTMLElement, { live = true }: RowOptions = {}): TransitionConfig {
  moved.add(row);
  if (!live) return { duration: 0 };
  row.inert = false;
  holdGap(row);
  const duration = tokenMs(row, "--row-fade", 0) + tokenMs(row, "--row-fold", 0);
  row.inert = true;
  return { duration };
}
