import { tokenMs } from "#src/lib/motion.js";

/** Past this many rows a sort lands at once: nobody follows 51 rows, and each one costs a layer. */
const MAX_ROWS = 50;

const rowsOf = (table: HTMLTableElement) => [...table.tBodies].flatMap((body) => [...body.rows]);

/** Each row's top inside the table, stacked in this order. */
function tops(rows: HTMLTableRowElement[], heights: Map<HTMLTableRowElement, number>) {
  let y = 0;
  return new Map(
    rows.map((row) => {
      const top = y;
      y += heights.get(row) ?? 0;
      return [row, top];
    }),
  );
}

/** How far a row still is from its place, mid-glide. */
function offsetOf(row: HTMLElement): number {
  const [, y] = getComputedStyle(row).translate.split(" ");
  return y ? Number.parseFloat(y) : 0;
}

/**
 * Sorted rows glide to their new place: `<table {@attach glideRows}>`. Only the same rows in a new
 * order move: a filter, a page or an added row lands at once.
 */
export function glideRows(table: HTMLTableElement): () => void {
  let before = rowsOf(table);
  const glides = new WeakMap<HTMLElement, Animation>();

  // It runs after Svelte has moved the rows and before the browser paints them.
  const observer = new MutationObserver((changes) => {
    if (!changes.some(({ target }) => target === table || target.parentNode === table)) return;
    const was = before;
    const now = rowsOf(table);
    before = now;
    if (now.length !== was.length || now.length > MAX_ROWS) return;
    const known = new Set(was);
    if (!now.every((row) => known.has(row)) || now.every((row, i) => row === was[i])) return;

    const duration = tokenMs(table, "--duration-fast", 0);
    if (!duration || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const easing = getComputedStyle(table).getPropertyValue("--ease-smooth-out") || "ease-out";
    const heights = new Map(now.map((row) => [row, row.getBoundingClientRect().height]));
    const from = tops(was, heights);
    const to = tops(now, heights);
    const moves = now.map((row) => ({
      row,
      by: (from.get(row) ?? 0) - (to.get(row) ?? 0) + offsetOf(row),
    }));

    for (const { row, by } of moves) {
      glides.get(row)?.cancel();
      if (Math.abs(by) < 1) continue;
      glides.set(row, row.animate({ translate: [`0 ${by}px`, "0 0"] }, { duration, easing }));
    }
  });
  observer.observe(table, { childList: true, subtree: true });
  return () => observer.disconnect();
}
