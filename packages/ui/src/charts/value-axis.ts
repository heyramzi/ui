import { scaleLinear } from "d3-scale";

/** What a chart hands its value scale: `nice` and a tick count, or both settled here. */
export type ValueAxis = { domain: [number, number]; nice: boolean; ticks: number | number[] };

/** Even ticks for a domain. When it goes under zero one of them does too, so the depth can be read. */
export function ticksBelowZero(domain: [number, number], count = 4): number[] {
  const ticks = scaleLinear().domain(domain).ticks(count);
  return domain[0] < 0 && ticks[0] >= 0 ? [ticks[0] - (ticks[1] - ticks[0]), ...ticks] : ticks;
}

/** The value axis for data from `low` to `high`, always with zero on it. */
export function valueAxis(low: number, high: number, count = 4): ValueAxis {
  const top = Math.max(0, high);
  if (!(low < 0)) return { domain: [0, top || 1], nice: true, ticks: count };
  const [from, to] = scaleLinear().domain([low, top]).nice().domain();
  const ticks = ticksBelowZero([from, to], count);
  return { domain: [Math.min(from, ticks[0]), to], nice: false, ticks };
}

/** Whether a target's label, which sits over its line, has more room at the end of the plot. */
export function labelAtEnd(target: number, first: number[], last: number[]): boolean {
  const room = (values: number[]) =>
    Math.min(...values.filter((v) => v >= target).map((v) => v - target), Infinity);
  return room(last) > room(first);
}
