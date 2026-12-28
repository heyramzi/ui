import { scaleLinear } from "d3-scale";

/**
 * One bar. `value` is the change, up or down. On a `total` row it sets the running total, like an
 * opening balance; leave it out to show the total so far, like a closing one.
 */
export type WaterfallStep = { label: string; value?: number; total?: boolean };

export type WaterfallKind = "up" | "down" | "total";

/** A bar from `start` to `end`. `end` is also the running total after it. */
export type WaterfallRow = {
  i: number;
  label: string;
  kind: WaterfallKind;
  start: number;
  end: number;
  /** Null on a total, which changes nothing. */
  change: number | null;
};

/** Drops float drift, so 0.3 less 0.1 less 0.2 lands on 0 and never reads "-0". */
const tidy = (v: number) => Math.round(v * 1e6) / 1e6 + 0;

/** Floats each change on the running total. A total stands on zero. */
export function waterfallRows(data: WaterfallStep[]): WaterfallRow[] {
  let running = 0;
  return data.map(({ label, value, total }, i) => {
    if (total) {
      running = value ?? running;
      return { i, label, kind: "total", start: 0, end: running, change: null };
    }
    const start = running;
    const change = value ?? 0;
    running = tidy(start + change);
    return { i, label, kind: change < 0 ? "down" : "up", start, end: running, change };
  });
}

/** The lowest and highest level any bar reaches, always with zero inside. */
export function waterfallDomain(rows: WaterfallRow[]): [number, number] {
  const levels = rows.flatMap((d) => [d.start, d.end]);
  const low = Math.min(0, ...levels);
  const high = Math.max(0, ...levels);
  return low === high ? [0, 1] : [low, high];
}

/** The value axis. When a bar goes under zero, a tick does too, so its depth can be read. */
export function waterfallScale(
  rows: WaterfallRow[],
  count = 4,
): { domain: [number, number]; ticks: number[] } {
  let [low, high] = waterfallDomain(rows);
  let ticks = scaleLinear().domain([low, high]).ticks(count);
  if (low < 0) {
    if (ticks[0] >= 0) {
      ticks = [ticks[0] - (ticks[1] - ticks[0]), ...ticks];
      low = ticks[0];
    }
    // Keeps the lowest bar off the names under the plot.
    low = Math.min(low, Math.min(...rows.map((d) => d.end)) - (high - low) * 0.05);
  }
  return { domain: [low, high], ticks };
}

/** Whether a line joins row `i` to the next: they share a level unless a total resets it. */
export function waterfallJoins(rows: WaterfallRow[], i: number): boolean {
  const next = rows[i + 1];
  if (!next) return false;
  return (next.kind === "total" ? next.end : next.start) === rows[i].end;
}
