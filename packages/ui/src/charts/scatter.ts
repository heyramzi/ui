import { scaleLinear } from "d3-scale";
import { numeric } from "#src/charts/stack.js";

export type ScatterRow<T> = {
  i: number;
  x: number;
  y: number;
  size: number | null;
  name: string;
  group: string | null;
  source: T;
};

/** The radius of a point with no size, and the smallest a bubble gets. */
export const DOT = 5;
const SMALLEST = 3;

/** A bubble's radius. Its area follows the value, so twice the value is twice the ink. */
export function bubbleRadius(size: number | null, max: number, widest: number): number {
  if (size === null || !(size > 0) || !(max > 0)) return SMALLEST;
  return Math.max(SMALLEST, Math.sqrt(size / max) * widest);
}

/** The points in order of x. A row with no x or no y has no place, so it's left out. */
export function scatterRows<T extends Record<string, unknown>>(
  data: T[],
  keys: { x: string; y: string; size?: string; name?: string; group?: string },
  nameOf: (n: number) => string,
): ScatterRow<T>[] {
  return data
    .flatMap((source, at) => {
      const [x, y] = [numeric(source[keys.x]), numeric(source[keys.y])];
      if (x === null || y === null) return [];
      const size = keys.size ? numeric(source[keys.size]) : null;
      const name = keys.name ? String(source[keys.name]) : nameOf(at + 1);
      const group = keys.group ? String(source[keys.group]) : null;
      return [{ x, y, size, name, group, source }];
    })
    .sort((a, b) => a.x - b.x || a.y - b.y)
    .map((row, i) => ({ i, ...row }));
}

/**
 * A number axis for points: from the lowest to the highest, not from zero, with room at both ends
 * for a bubble `radius` px wide on a plot `length` px long. Zero joins when it's close by.
 */
export function pointAxis(
  values: number[],
  length: number,
  radius: number,
  count: number,
): { domain: [number, number]; ticks: number[] } {
  if (values.length === 0) return { domain: [0, 1], ticks: [] };
  let [low, high] = [Math.min(...values), Math.max(...values)];
  const positive = low >= 0;
  const negative = high <= 0;
  if (low === high) {
    const around = Math.abs(low) / 2 || 1;
    [low, high] = [low - around, high + around];
  }
  const span = high - low;
  if (positive && low < span * 0.35) low = 0;
  if (negative && -high < span * 0.35) high = 0;
  const share = Math.min(0.3, (radius + 4) / Math.max(1, length));
  const room = ((high - low) * share) / (1 - share * 2);
  const domain: [number, number] = [low - room, high + room];
  // The room under zero is for the bubbles. A tick there would read as data that can go negative.
  const ticks = scaleLinear()
    .domain(domain)
    .ticks(count)
    .filter((t) => (!positive || t >= 0) && (!negative || t <= 0));
  return { domain, ticks };
}

/**
 * The point an arrow key moves to: left and right go to the nearest x, up and down to the nearest y.
 * Each way walks through every point once. `undefined` means the key isn't the plot's.
 */
export function scatterStep(
  rows: { i: number; x: number; y: number }[],
  key: string,
  at: number,
): number | undefined {
  const upward = key === "ArrowUp" || key === "ArrowDown";
  if (rows.length === 0 || !(upward || key === "ArrowLeft" || key === "ArrowRight"))
    return undefined;
  const order = upward ? [...rows].sort((a, b) => a.y - b.y || a.x - b.x) : rows;
  const ahead = key === "ArrowUp" || key === "ArrowRight";
  if (at < 0) return (ahead ? order[0] : order[order.length - 1]).i;
  const next = order.findIndex((row) => row.i === at) + (ahead ? 1 : -1);
  return (order[next] ?? order[ahead ? order.length - 1 : 0]).i;
}
