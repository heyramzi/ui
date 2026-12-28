import type { Control } from "#lib/playground/controls.js";
import { overrides } from "#lib/playground/overrides.js";
import { valueOf, type Values } from "#lib/playground/values.js";

export type Row = Record<string, string | number>;
/** A chart's rows, and the props that name what's in them. */
export type Sample = { data: Row[]; props: Record<string, unknown> };

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const SERIES = ["revenue", "cost", "profit", "refunds", "fees", "taxes"];
const SLICES = ["Direct", "Search", "Social", "Email", "Ads", "Partners"];
const RINGS = ["Move", "Exercise", "Stand", "Sleep", "Water", "Focus"];

/** mulberry32: the same seed gives the same numbers in every browser. */
function random(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A line that drifts up from `from`, on round tens. */
function walk(next: () => number, points: number, from: number): number[] {
  let level = from;
  return Array.from({ length: points }, () => {
    level = Math.max(from * 0.3, level * (0.88 + next() * 0.3));
    return Math.round(level / 10) * 10;
  });
}

const day = (index: number) => new Date(Date.UTC(2026, 6, 1 + index)).toISOString().slice(0, 10);
const color = (index: number) => `var(--chart-${index + 1})`;

export function sampleOf(slug: string, controls: Control[], values: Values): Sample | null {
  const spec = overrides[slug]?.sample;
  if (!spec) return null;
  const count = (name: string) => {
    const control = controls.find((one) => one.name === `data.${name}`);
    return control ? Number(valueOf(control, values)) : 1;
  };
  const points = count("points");
  const next = random(count("seed"));

  switch (spec.kind) {
    case "rows": {
      const keys = SERIES.slice(0, count("series"));
      const lines = keys.map((_, i) => walk(next, points, 5000 / (i + 1)));
      const data = Array.from({ length: points }, (_, i) => ({
        period: points <= 12 ? MONTHS[i] : `W${i + 1}`,
        ...Object.fromEntries(keys.map((key, line) => [key, lines[line][i]])),
      }));
      const series = keys.map((key, i) => ({
        key,
        label: key[0].toUpperCase() + key.slice(1),
        color: color(i),
      }));
      return { data, props: keys.length > 1 ? { series } : { yKey: keys[0] } };
    }
    case "dates": {
      const [value, value2] = [walk(next, points, 1200), walk(next, points, 900)];
      const both = count("series") > 1;
      const data = value.map((v, i) => ({
        date: day(i),
        value: v,
        ...(both && { value2: value2[i] }),
      }));
      return { data, props: {} };
    }
    case "steps":
      return { data: walk(next, points, 400).map((v, i) => ({ i, v })), props: {} };
    case "slices":
    case "rings": {
      const names = spec.kind === "slices" ? SLICES : RINGS;
      const data = names.slice(0, points).map((label, i) => ({
        label,
        value: Math.round(20 + next() * 75) * 10,
        maxValue: 1000,
        color: color(i),
      }));
      return { data, props: {} };
    }
  }
}
