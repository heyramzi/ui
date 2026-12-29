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

/** The ends and labels a caller sets on a value axis. `target` is a reference line's value. */
type Ends = {
  yMin?: number;
  yMax?: number;
  yTicks?: number[];
  softMax?: boolean;
  target?: number;
};

/** Where the value axis ends. A `yMax` holds whatever the values do, and only a target lifts it. */
export function axisTop(
  values: number[],
  { yMax, yTicks = [], softMax = false, target = -Infinity }: Ends = {},
): number {
  if (yMax !== undefined) return Math.max(yMax, target);
  return Math.max(softMax ? softTop(values) : Math.max(0, ...values), ...yTicks);
}

/** The value axis for every value a chart draws, its target included, with the ends the caller set. */
export function fitAxis(values: number[], ends: Ends = {}): ValueAxis {
  const { yMin, yMax, yTicks } = ends;
  const top = axisTop(values, ends);
  const axis: ValueAxis =
    yMin === undefined || yMin <= 0
      ? valueAxis(Math.min(yMin ?? 0, ...values, ...(yTicks ?? [])), top)
      : { domain: [yMin, top], nice: true, ticks: 4 };
  const from = axis.domain[0];
  if (yTicks) {
    return { domain: [from, top], nice: false, ticks: yTicks.filter((t) => t >= from && t <= top) };
  }
  if (yMax === undefined || top <= from) return axis;
  // A set end stays where it is, so nothing rounds it up.
  const ticks = Array.isArray(axis.ticks) ? axis.ticks.filter((t) => t <= top) : axis.ticks;
  return { domain: [from, top], nice: false, ticks };
}

/** Whether a target's label, which sits over its line, has more room at the end of the plot. */
export function labelAtEnd(target: number, first: number[], last: number[]): boolean {
  const room = (values: number[]) =>
    Math.min(...values.filter((v) => v >= target).map((v) => v - target), Infinity);
  return room(last) > room(first);
}
