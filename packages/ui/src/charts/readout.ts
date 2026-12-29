import { chartTable, withDetails, type ChartTable } from "#src/charts/chart-a11y.js";
import type { ChartLabels } from "#src/charts/labels.js";
import { numeric } from "#src/charts/stack.js";

/** An extra tooltip row, already formatted. The same shape as BarChart's `details`. */
export type ChartDetail = { label: string; value: string };

/** What a hovered row says, in the tooltip and in the hidden table. */
export type Readout<T> = {
  series: { key: string; label: string; color: string }[];
  /** The keys the total row adds up. With none there's no total row. */
  totalOf: string[];
  details?: (d: T) => ChartDetail[];
  /** `false` drops a missing value's tooltip row. The hidden table keeps its cell. */
  showMissing: boolean;
  format: (v: number) => string;
  words: ChartLabels;
};

/** The sum of a row's values, or null when it has none. */
function rowTotal(row: Record<string, unknown>, keys: string[]): number | null {
  const values = keys.map((key) => numeric(row[key])).filter((v) => v !== null);
  return values.length > 0 ? values.reduce((sum, v) => sum + v, 0) : null;
}

/** The tooltip's rows for one point: each series, the total, then the caller's own. */
export function tooltipRows<T extends Record<string, unknown>>(
  d: T,
  { series, totalOf, details, showMissing, format, words }: Readout<T>,
): { label: string; value: string; color: string }[] {
  // A missing point reads as no data, never the 0 Number(null) would claim.
  const row = (label: string, value: unknown, color: string) => {
    if (value == null) return showMissing ? [{ label, value: words.noData, color }] : [];
    return [{ label, value: format(Number(value)), color }];
  };
  // WHY a clear dot on the extra rows: it keeps their labels in line with the ones above.
  const plain = "transparent";
  return [
    ...series.flatMap((s) => row(s.label, d[s.key], s.color)),
    ...(totalOf.length > 0 ? row(words.total, rowTotal(d, totalOf), plain) : []),
    ...(details?.(d) ?? []).map((extra) => ({ ...extra, color: plain })),
  ];
}

/** The hidden table and spoken summary, with the same columns the tooltip has rows. */
export function readoutTable<T extends Record<string, unknown>>(
  data: T[],
  x: (d: T) => string,
  { series, totalOf, details, format, words }: Readout<T>,
  xLabel: string,
): ChartTable {
  const table = chartTable(
    data,
    x,
    [
      ...series.map((s) => ({ label: s.label, value: (d: T): unknown => d[s.key] })),
      ...(totalOf.length > 0
        ? [{ label: words.total, value: (d: T): unknown => rowTotal(d, totalOf) }]
        : []),
    ],
    format,
    { xLabel, labels: words },
  );
  return details ? withDetails(table, data.map(details), words.noData) : table;
}
