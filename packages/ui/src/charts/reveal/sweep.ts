/*
 * When a chart's own entrance reaches a point, so a particle lands as the solid mark gets there.
 * Ported from Bklit UI (https://bklit.com), MIT License, Copyright (c) 2026 uixmat.
 */
import { arcProgress } from "#src/charts/dither.js";

/** The way a mark enters: round from an angle, or open from the middle of the drawing. */
export type Sweep =
  | { kind: "turn"; from: number; span: number }
  | { kind: "open"; axis: "x" | "y" };

/** The share of its time Svelte's `expoInOut` has used when it reaches `progress`. */
export function expoInOutTime(progress: number): number {
  if (progress <= 0) return 0;
  if (progress >= 1) return 1;
  const time =
    progress < 0.5 ? (Math.log2(2 * progress) + 10) / 20 : (10 - Math.log2(2 - 2 * progress)) / 20;
  return Math.max(0, time);
}

/** The same for `--chart-ease-reveal`, `cubic-bezier(0.85, 0, 0.15, 1)`. */
export function cssRevealTime(progress: number): number {
  const p = Math.min(1, Math.max(0, progress));
  // The curve's height is a smoothstep of s, which has this exact inverse.
  const s = 0.5 - Math.sin(Math.asin(1 - 2 * p) / 3);
  return 2.55 * (1 - s) ** 2 * s + 0.45 * (1 - s) * s ** 2 + s ** 3;
}

/** How far round its arc a point sits, 0 to 1, measured from the arc's centre. */
export function turnProgress(x: number, y: number, from: number, span: number): number {
  return arcProgress(Math.atan2(y, x) - from, span);
}

/** How open a shape is, 0 to 1, when it reaches `at`. `half` is its finished size from the middle. */
export function openProgress(at: number, middle: number, half: number): number {
  return half > 0 ? Math.min(1, Math.abs(at - middle) / half) : 0;
}

/** The same numbers every time, so every replay looks alike. */
export function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1_664_525 + 1_013_904_223) % 4_294_967_296;
    return state / 4_294_967_296;
  };
}
