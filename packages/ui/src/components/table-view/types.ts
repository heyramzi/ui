import type { Snippet } from "svelte";

/** One column of a `TableView`. */
export interface TableColumn<Row> {
  /** The key of the value in the row, or any name when `value` or `cell` is set. */
  key: string;
  label: string;
  /** The long form of a short label, on hover and focus. */
  hint?: string;
  /** Works the value out from the row. `null` draws the table's `emptyLabel`. */
  value?: (row: Row) => unknown;
  /** Draws this column's cells. */
  cell?: Snippet<[Row]>;
  /** More about one cell, on hover and focus. */
  title?: (row: Row) => string | undefined;
  /** 0 to 1: a share-of-max track drawn before the value. */
  bar?: (row: Row) => number;
  /** A number or an amount: right-aligned, tabular figures, never wraps. */
  numeric?: boolean;
  /** Turns the raw value into the text shown. A string value that has no `format` prints as it is. A money column passes its own currency formatter. */
  format?: (value: unknown, row: Row) => string;
  /** A column width such as `"30%"` or `"8rem"`. Leave it out and the table shares the rest. */
  width?: string;
  /** Draws the column in the muted colour. */
  muted?: boolean | ((row: Row) => boolean);
  /** The column the eye lands on first. */
  strong?: boolean;
  /** A loss or an overrun: the value turns the destructive colour. */
  negative?: (row: Row) => boolean;
  /** Click or press Enter on the head to sort. The table sorts nothing itself: bind `sort` and order `rows` with `sortRows`. */
  sortable?: boolean;
  /** Ranks the rows by this number, highest first, and the table does the sorting. Grouped rows keep their order. */
  sort?: (row: Row) => number;
  /** Lifts the column's cells above the row link, so a button or a link inside it takes its own click. */
  interactive?: boolean;
  /** Hidden below this breakpoint, head and cells both. */
  hideBelow?: "sm" | "md" | "lg";
  /** Pins the column to the left edge while the table scrolls sideways. */
  sticky?: boolean;
  /** Extra classes on the column's cells (and its head, unless `headClass` is set). */
  class?: string;
  headClass?: string;
}
