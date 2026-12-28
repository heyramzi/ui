/*
 * The area-true scale and the parallel gaps follow Bklit UI's radial bars (https://bklit.com),
 * MIT License, Copyright (c) 2026 uixmat.
 */
import { scaleRadial } from "d3-scale";
import { arc } from "d3-shape";
import { niceStep } from "#src/charts/dual-axis.js";
import { polarAngle, TAU } from "#src/charts/polar.js";

export type RadialBar = { label: string; value: number; color?: string };

/** A bar's part of its turn. The rest is the gap to the next one. */
const SHARE = 0.82;
/** The widest a bar gets, so 3 of them don't close into a pie. */
const WIDEST = TAU / 6;

/** The value at the end of a track: `max`, or the next round number over the data. */
export function radialMax(values: number[], max?: number): number {
  if (max && max > 0) return max;
  const top = Math.max(0, ...values);
  if (top === 0) return 1;
  const step = niceStep(top / 5);
  return Number((Math.ceil(top / step - 1e-9) * step).toPrecision(12));
}

/** Value to radius. The bar widens as it leaves the centre, so its area follows the value, not its length. */
export function radialRadius(value: number, max: number, inner: number, outer: number): number {
  if (!(value > 0)) return inner;
  const at = scaleRadial().domain([0, max]).range([inner, outer]).clamp(true)(value);
  // A small value still shows.
  return Math.min(outer, Math.max(inner + 2, at));
}

/** The outline of bar `i`, from the inner circle out to `outer`. */
export function radialBarPath(i: number, count: number, inner: number, outer: number): string {
  const middle = polarAngle(i, count);
  const pitch = TAU / count;
  const half = Math.min(pitch, WIDEST / SHARE) / 2;
  return (
    arc<null>()
      .innerRadius(inner)
      .outerRadius(Math.max(inner, outer))
      .startAngle(middle - half)
      .endAngle(middle + half)
      .padAngle(half * 2 * (1 - SHARE))
      .cornerRadius(4)(null) ?? ""
  );
}
