/** One series at one row: `from` is the edge nearer zero, `to` the edge its line is drawn on. */
export type StackBand = { from: number; to: number };

export type Stack = {
  /** One entry per row, keyed by series. Null where the series has no value. */
  rows: Record<string, StackBand | null>[];
  /** The lowest and highest edge, always with zero inside. */
  low: number;
  high: number;
};

/** A cell as a number, or null when it holds none. */
export function numeric(value: unknown): number | null {
  if (value == null) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/** The rows whose value has no measured neighbour on either side, so no line reaches them. */
export function lonePoints<T extends Record<string, unknown>>(data: T[], key: string): T[] {
  const has = (i: number) => data[i] !== undefined && numeric(data[i][key]) !== null;
  return data.filter((_, i) => has(i) && !has(i - 1) && !has(i + 1));
}

/** Whether a series only runs under zero, so its line is the bottom of its area. */
export function sinks(data: Record<string, unknown>[], key: string): boolean {
  const values = data.map((d) => numeric(d[key]) ?? 0);
  return Math.min(...values) < 0 && Math.max(...values) <= 0;
}

/**
 * Stacks the series in order, the first one on zero. Negative values pile down from zero on their
 * own, as in d3's diverging offset, so a loss never eats into the gains above it.
 */
export function stackSeries(data: Record<string, unknown>[], keys: string[]): Stack {
  // WHY not d3's own: it puts a 0 back on the baseline, which would drop a line through the areas
  // under it. Here a 0 stays on the side its series is on.
  const under = new Set(keys.filter((key) => sinks(data, key)));
  let low = 0;
  let high = 0;
  const rows = data.map((d) => {
    let up = 0;
    let down = 0;
    const bands: Record<string, StackBand | null> = {};
    for (const key of keys) {
      const value = numeric(d[key]);
      if (value === null) {
        bands[key] = null;
      } else if (value < 0 || (value === 0 && under.has(key))) {
        bands[key] = { from: down, to: down + value };
        down += value;
      } else {
        bands[key] = { from: up, to: up + value };
        up += value;
      }
    }
    low = Math.min(low, down);
    high = Math.max(high, up);
    return bands;
  });
  return { rows, low, high };
}
