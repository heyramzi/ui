import { cubicInOut } from "svelte/easing";

/** Mirrors `--chart-motion-reveal` in chart-tokens.css, for when no element is mounted to read it from. */
export const REVEAL_MS = 1100;

/** Rescales the axes when the data changes; the first render never animates. */
export const DOMAIN_MOTION = { type: "tween", duration: 500, easing: cubicInOut } as const;

/** The tooltip sits beside the hovered point at the top of the plot, so it never chases the cursor. */
export const TOOLTIP_TOP = 8;
export const TOOLTIP_GAP = 16;

/** A chart duration token in ms, read off a mounted element. Lives in `lib/motion` now. */
export { tokenMs } from "#src/lib/motion.js";

const placesOf = (value: number) => String(value).split(".")[1]?.length ?? 0;

/** A frame of a count with no more decimals than its two ends, so a formatter never prints $8,099.926. */
export function countFrame(from: number, to: number, share: number): number {
  if (share >= 1) return to;
  // A share of 1, such as 0.42 for 42%, still needs whole percents to count through.
  const least = Math.abs(to - from) <= 1 ? 2 : 0;
  const places = Math.min(Math.max(placesOf(from), placesOf(to), least), 10);
  return Number((from + (to - from) * share).toFixed(places));
}
