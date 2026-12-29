import { scaleLinear } from "d3-scale";

/** What a chart hands its value scale: `nice` and a tick count, or both settled here. */
export type ValueAxis = { domain: [number, number]; nice: boolean; ticks: number | number[] };

/** Even ticks for a domain. When it goes under zero one of them does too, so the depth can be read. */
function ticksBelowZero(domain: [number, number], count: number): number[] {
  const ticks = scaleLinear().domain(domain).ticks(count);
  return domain[0] < 0 && ticks[0] >= 0 ? [ticks[0] - (ticks[1] - ticks[0]), ...ticks] : ticks;
}

/** The value axis for data from `low` to `high`, always with zero on it. */
export function valueAxis(low: number, high: number, count = 4): ValueAxis {
  const top = Math.max(0, high);
  // All zero: only the 0 is worth a label, since 0.2 of a user means nothing.
  if (!(low < 0) && top === 0) return { domain: [0, 1], nice: false, ticks: [0] };
  if (!(low < 0)) return { domain: [0, top], nice: true, ticks: count };
  const [from, to] = scaleLinear().domain([low, top]).nice().domain();
  const ticks = ticksBelowZero([from, to], count);
  return { domain: [Math.min(from, ticks[0]), to], nice: false, ticks };
}

/** The top of the scale. With an outlier, it stops a little over the usual values, so one wild day can't flatten the rest. */
export function softTop(values: number[]): number {
  const top = Math.max(0, ...values);
  const above = values.filter((v) => v > 0).sort((a, b) => a - b);
  if (above.length < 10) return top;
  const usual = above[Math.floor(above.length * 0.95)];
  return top > usual * 2 ? usual * 1.3 : top;
}

/** Whether a target's label, which sits over its line, has more room at the end of the plot. */
export function labelAtEnd(target: number, first: number[], last: number[]): boolean {
  const room = (values: number[]) =>
    Math.min(...values.filter((v) => v >= target).map((v) => v - target), Infinity);
  return room(last) > room(first);
}
