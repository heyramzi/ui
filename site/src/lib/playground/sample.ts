import type { Control } from "#lib/playground/controls.js";
import { overrides } from "#lib/playground/overrides.js";
import { valueOf, type Values } from "#lib/playground/values.js";

type Cell = string | number | boolean;
export type Row = Record<string, Cell | Record<string, Cell>[]>;
/** A chart's rows, and the props that name what's in them. */
export type Sample = { data: Row[]; props: Record<string, unknown> };

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const SERIES = ["revenue", "cost", "profit", "refunds", "fees", "taxes"];
const SLICES = ["Direct", "Search", "Social", "Email", "Ads", "Partners"];
const STAGES = ["Leads", "Qualified", "Call", "Audit", "Proposal", "Contract", "Signed"];
/** What moves a month's cash, and by how much of the opening balance. */
const CHANGES: [label: string, share: number][] = [
  ["Retainers", 1.3],
  ["Payroll", -1.1],
  ["Projects", 0.6],
  ["Freelancers", -0.35],
  ["Tax", -0.5],
  ["Late invoice", 0.4],
  ["Software", -0.1],
  ["Refund", -0.15],
];
const CLIENTS = [
  "Northwind",
  "Fern & Co",
  "Harbor",
  "Atlas Labs",
  "Bright Dental",
  "Oak Street",
  "Pilot",
  "Maple Foods",
  "Studio Nine",
  "Quill",
  "Summit Legal",
  "Tidewater",
];
const WORK = ["Retainers", "Projects", "Audits", "Training", "Support"];
const SOURCES = ["Referrals", "Google Ads", "Newsletter", "LinkedIn", "Events"];
/** Lines over the bars: what each counts, and about how many. */
const COUNTS: [key: string, around: number][] = [
  ["clients", 40],
  ["projects", 24],
];
const AXES = [
  "Communication",
  "Punctual delivery",
  "Budget",
  "Reply speed",
  "Scope control",
  "Quality",
  "Reporting",
  "Strategy",
  "Handover",
  "Support",
];
/** One client per radar shape. */
const SHAPES = ["Northwind", "Harbour Hotel", "Bright Dental", "Atelier Morel"];
const SERVICES = ["Retainer", "Website", "Ads", "Branding", "Email", "Support"];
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
const capital = (key: string) => key[0].toUpperCase() + key.slice(1);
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
      const over = COUNTS.slice(0, spec.lines ? count("lines") : 0).map(([key, around]) => ({
        key,
        values: walk(next, points, around * 10).map((v) => v / 10),
      }));
      const data = Array.from({ length: points }, (_, i) => ({
        period: points <= 12 ? MONTHS[i] : `W${i + 1}`,
        ...Object.fromEntries(keys.map((key, line) => [key, lines[line][i]])),
        ...Object.fromEntries(over.map(({ key, values }) => [key, values[i]])),
      }));
      const series = keys.map((key, i) => ({ key, label: capital(key), color: color(i) }));
      const drawn = over.map(({ key }) => ({ key, label: capital(key), axis: "right" }));
      return {
        data,
        props: {
          ...(keys.length > 1 ? { series } : { yKey: keys[0] }),
          ...(drawn.length > 0 && { lines: drawn }),
        },
      };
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
    // A quieter weekend, a tide over the months, and a week off that has no rows.
    case "days": {
      const off = Math.floor(points * (0.3 + next() * 0.4));
      const phase = next() * 6;
      const data = Array.from({ length: points }, (_, i) => {
        const weekend = new Date(`${day(i)}T00:00Z`).getUTCDay() % 6 === 0;
        const tide = 8 + 4 * Math.sin(phase + i / 25);
        const value = Math.round(tide * (weekend ? next() * 0.25 : 0.3 + next() * 1.2));
        return { date: day(i), value };
      });
      return { data: data.filter((_, i) => i < off || i >= off + 7), props: {} };
    }
    // The last stage is always the sale, however many come before it.
    case "stages": {
      const names = [...STAGES.slice(0, points - 1), STAGES[STAGES.length - 1]];
      let value = 200 + Math.round(next() * 300);
      const data = names.map((label, i) => {
        if (i > 0) value = Math.round(value * (0.4 + next() * 0.4));
        return { label, value };
      });
      return { data, props: {} };
    }
    case "changes": {
      const opening = 14_000 + Math.round(next() * 100) * 100;
      const changes = CHANGES.slice(0, points - 2).map(([label, share]) => ({
        label,
        value: Math.round((opening * share * (0.7 + next() * 0.6)) / 100) * 100,
      }));
      const data: Row[] = [
        { label: "Opening", value: opening, total: true },
        ...changes,
        { label: "Closing", total: true },
      ];
      return { data, props: {} };
    }
    // A few big clients and a tail of small ones, dealt out over the groups.
    case "clients": {
      const groups = count("series");
      const clients = Array.from({ length: points }, (_, i) => ({
        label: CLIENTS[i % CLIENTS.length] + (i < CLIENTS.length ? "" : " 2"),
        value: Math.round((90 * (0.5 + next())) / (1 + i * 0.35)) * 1000,
      }));
      if (groups === 1) return { data: clients, props: {} };
      const data = WORK.slice(0, Math.min(groups, points)).map((label, g) => ({
        label,
        children: clients.filter((_, i) => i % groups === g),
      }));
      return { data, props: {} };
    }
    // Every lead has a call, and each step after it loses some.
    case "flows": {
      const from = SOURCES.slice(0, points).map((source) => ({
        source,
        target: "Call",
        value: 20 + Math.round(next() * 60),
      }));
      const calls = from.reduce((sum, link) => sum + link.value, 0);
      const proposals = Math.round(calls * (0.45 + next() * 0.25));
      const signed = Math.round(proposals * (0.3 + next() * 0.4));
      const data = [
        ...from,
        { source: "Call", target: "Proposal", value: proposals },
        { source: "Call", target: "Lost", value: calls - proposals },
        { source: "Proposal", target: "Signed", value: signed },
        { source: "Proposal", target: "Lost", value: proposals - signed },
      ];
      return { data, props: {} };
    }
    // Scores out of 10, one client per shape.
    case "axes": {
      const series = SHAPES.slice(0, count("series")).map((label, i) => ({
        key: `client${i + 1}`,
        label,
        color: color(i),
      }));
      const data = AXES.slice(0, points).map((area) => ({
        area,
        ...Object.fromEntries(series.map(({ key }) => [key, Math.round(35 + next() * 60) / 10])),
      }));
      const shapes = series.length > 1 ? { series } : { yKey: series[0].key };
      return { data, props: shapes };
    }
    case "months": {
      const data = MONTHS.slice(0, points).map((label) => ({
        label,
        value: Math.round(12 + next() * 62),
      }));
      return { data, props: {} };
    }
    // The longer the hours, the thinner the margin, and each service has hours of its own.
    case "points": {
      const groups = SERVICES.slice(0, count("series"));
      const data = Array.from({ length: points }, (_, i) => {
        const group = i % groups.length;
        const hours = Math.round(12 + (group / groups.length) * 60 + next() * 70);
        return {
          client: `Client ${i + 1}`,
          hours,
          margin: Math.round(58 - hours * 0.3 + (next() - 0.5) * 22),
          revenue: Math.round((hours * (70 + next() * 110)) / 100) * 100,
          service: groups[group],
        };
      });
      const series = groups.map((key, i) => ({ key, color: color(i) }));
      return { data, props: groups.length > 1 ? { groupKey: "service", series } : {} };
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
