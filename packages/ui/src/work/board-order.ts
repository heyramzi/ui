import type { KanbanMove, KanbanSortKey } from "#src/work/kanban-types.js";

// Fractional indexing, so a move writes one row instead of renumbering a column; it's the
// CC0 algorithm from https://observablehq.com/@dgreensp/implementing-fractional-indexing.
const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const INT_DIGITS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const ZERO = DIGITS.charAt(0);

function integerLength(head: string): number {
  const i = INT_DIGITS.indexOf(head);
  if (i === -1) throw new Error("invalid order key head: " + head);
  const half = INT_DIGITS.length / 2;
  return i < half ? half - i + 1 : i - half + 2;
}

function integerPart(key: string): string {
  const length = integerLength(key.charAt(0));
  if (length > key.length) throw new Error("invalid order key: " + key);
  return key.slice(0, length);
}

function smallestInteger(): string {
  return INT_DIGITS.charAt(0) + ZERO.repeat(INT_DIGITS.length / 2);
}

function midpoint(a: string, b: string | null): string {
  if (b != null && a >= b) throw new Error(a + " >= " + b);
  if (a.slice(-1) === ZERO || (b && b.slice(-1) === ZERO)) throw new Error("trailing zero");

  if (b) {
    let n = 0;
    while ((a[n] ?? ZERO) === b[n]) n++;
    if (n > 0) return b.slice(0, n) + midpoint(a.slice(n), b.slice(n));
  }

  const digitA = a ? DIGITS.indexOf(a.charAt(0)) : 0;
  const digitB = b != null ? DIGITS.indexOf(b.charAt(0)) : DIGITS.length;
  if (digitB - digitA > 1) {
    return DIGITS.charAt(Math.round(0.5 * (digitA + digitB)));
  }
  if (b && b.length > 1) return b.slice(0, 1);
  return DIGITS.charAt(digitA) + midpoint(a.slice(1), null);
}

function incrementInteger(x: string): string | null {
  const head = x.charAt(0);
  let trailing = "";
  for (let i = x.length - 1; i >= 1; i--) {
    const d = DIGITS.indexOf(x.charAt(i)) + 1;
    if (d === DIGITS.length) trailing = ZERO + trailing;
    else return head + x.slice(1, i) + DIGITS.charAt(d) + trailing;
  }

  const headIndex = INT_DIGITS.indexOf(head);
  if (headIndex === INT_DIGITS.length - 1) return null;
  const h = INT_DIGITS.charAt(headIndex + 1);
  const delta = integerLength(h) - integerLength(head);
  return h + (delta > 0 ? trailing + ZERO : delta < 0 ? trailing.slice(1) : trailing);
}

function decrementInteger(x: string): string | null {
  const head = x.charAt(0);
  const last = DIGITS.charAt(DIGITS.length - 1);
  let trailing = "";
  for (let i = x.length - 1; i >= 1; i--) {
    const d = DIGITS.indexOf(x.charAt(i)) - 1;
    if (d === -1) trailing = last + trailing;
    else return head + x.slice(1, i) + DIGITS.charAt(d) + trailing;
  }

  const headIndex = INT_DIGITS.indexOf(head);
  if (headIndex === 0) return null;
  const h = INT_DIGITS.charAt(headIndex - 1);
  const delta = integerLength(h) - integerLength(head);
  return h + (delta > 0 ? trailing + last : delta < 0 ? trailing.slice(1) : trailing);
}

/** An order key that sorts strictly between `a` and `b`. Null means an open end. */
export function keyBetween(a: string | null, b: string | null): string {
  if (a != null && b != null && a > b) [a, b] = [b, a];

  if (a == null) {
    if (b == null) return INT_DIGITS.charAt(INT_DIGITS.length / 2) + ZERO;
    const ib = integerPart(b);
    const fb = b.slice(ib.length);
    if (ib === smallestInteger()) return ib + midpoint("", fb);
    if (ib < b) return ib;
    const res = decrementInteger(ib);
    if (res == null) throw new Error("cannot decrement any more");
    return res;
  }

  if (b == null) {
    const ia = integerPart(a);
    const fa = a.slice(ia.length);
    const i = incrementInteger(ia);
    return i == null ? ia + midpoint(fa, null) : i;
  }

  const ia = integerPart(a);
  const fa = a.slice(ia.length);
  const ib = integerPart(b);
  const fb = b.slice(ib.length);
  if (ia === ib) return ia + midpoint(fa, fb);

  const i = incrementInteger(ia);
  if (i == null) throw new Error("cannot increment any more");
  if (i < b) return i;
  return ia + midpoint(fa, null);
}

/**
 * The key a card should take when dropped at `index`. Rows may share a key or
 * have none, so the bounds skip both and only compare against real keys.
 */
export function boardOrderAt<T>(
  column: readonly T[],
  index: number,
  order: (item: T) => string | null | undefined,
): string {
  let lower: string | null = null;
  for (const item of column.slice(0, index)) {
    const key = order(item);
    if (key != null && (lower === null || key > lower)) lower = key;
  }

  let upper: string | null = null;
  for (const item of column.slice(index)) {
    const key = order(item);
    if (key != null && (lower === null || key > lower)) {
      upper = key;
      break;
    }
  }

  return keyBetween(lower, upper);
}

/** What decides the order of rows: the active sort, and what `"manual"` reads. */
export type RowOrder<T> = {
  sortKey: string;
  sortKeys: readonly KanbanSortKey<T>[];
  boardOrder?: (item: T) => string | null | undefined;
  manualTiebreak?: (a: T, b: T) => number;
};

/**
 * Compares two rows under the active sort, for the board and the list alike. Under `"manual"` a
 * row with no order key goes last.
 */
export function compareRows<T>(a: T, b: T, order: RowOrder<T>): number {
  const { sortKey, sortKeys, boardOrder, manualTiebreak } = order;
  if (sortKey !== "manual") {
    return sortKeys.find((entry) => entry.id === sortKey)?.compare(a, b) ?? 0;
  }
  const tie = manualTiebreak?.(a, b) ?? 0;
  if (!boardOrder) return tie;
  const ao = boardOrder(a);
  const bo = boardOrder(b);
  if (ao == null && bo == null) return tie;
  if (ao == null) return 1;
  if (bo == null) return -1;
  return ao < bo ? -1 : ao > bo ? 1 : tie;
}

/**
 * The move that puts a card at `index` of a column. `column` is in order and leaves the card out.
 */
export function moveToSlot<T>(
  column: readonly T[],
  index: number,
  columnId: string,
  getId: (item: T) => string,
  boardOrder?: (item: T) => string | null | undefined,
): KanbanMove {
  const before = column[index - 1];
  const after = column[index];
  return {
    columnId,
    ...(boardOrder ? { boardOrder: boardOrderAt(column, index, boardOrder) } : {}),
    beforeId: before === undefined ? null : getId(before),
    afterId: after === undefined ? null : getId(after),
  };
}

/** The move that takes a card one slot up or down its own column, if there's a slot that way. */
export function stepInColumn<T>(
  sorted: readonly T[],
  id: string,
  dir: 1 | -1,
  columnId: string,
  getId: (item: T) => string,
  boardOrder: (item: T) => string | null | undefined,
): KanbanMove | undefined {
  const index = sorted.findIndex((item) => getId(item) === id) + dir;
  if (index < 0 || index >= sorted.length) return;
  const rest = sorted.filter((item) => getId(item) !== id);
  return moveToSlot(rest, index, columnId, getId, boardOrder);
}
