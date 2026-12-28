import { TONE_COLOR } from "@heyramzi/ui/lib/tone.js";
import type { ApiPart, ApiProp } from "#lib/ComponentApi.svelte";
import { overrides, type Override, type Range } from "#lib/playground/overrides.js";

export type ControlValue = string | number | boolean;
export type Option = { value: ControlValue; label: string };

type Base = {
  /** The prop's name, or `data.points`, `data.series` and `data.seed` for a chart's sample. */
  name: string;
  label: string;
  section: "data" | "props";
  description?: string;
  /** The component's own default. Unset, the part decides. */
  default?: ControlValue;
  /** What the playground opens on, when that isn't the default. */
  start?: ControlValue;
};
export type Control = Base &
  (
    | { kind: "switch" }
    /** `auto` names the choice that leaves the prop unset, when it has no default. */
    | { kind: "choice"; options: Option[]; auto: string }
    | { kind: "number"; min: number; max: number; step: number }
    | { kind: "text" }
    /** The options are our tokens. A `#rrggbb` is taken too. */
    | { kind: "color"; options: Option[] }
  );

/** A prop with no control, and why it's written by hand. */
export type InCode = { name: string; type: string; why: Why };
export type Why = "callback" | "snippet" | "data" | "binding" | "class" | "attribute" | "hidden";

export const PALETTE: Option[] = [
  ...[1, 2, 3, 4, 5, 6].map((n) => ({ value: `var(--chart-series-${n})`, label: `chart-${n}` })),
  ...Object.entries(TONE_COLOR).map(([label, value]) => ({ value, label })),
];

// ========================= READING A TYPE

/** Written by hand: a link or a tag name from a shared URL would run on someone else's page. */
const ATTRIBUTE =
  /^(style|id|href|src|as|name|role|target|type|title|locale|ariaLabel|(aria|data)-.*)$/;

const words = (name: string) => {
  const text = name
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([a-z])(\d)/g, "$1 $2")
    .toLowerCase();
  return text[0].toUpperCase() + text.slice(1);
};

/** A type's literal, or undefined for an expression such as `(v) => String(v)`. */
export function literal(text: string | undefined): ControlValue | undefined {
  if (text === undefined) return undefined;
  try {
    const value: unknown = JSON.parse(text);
    return typeof value === "object" ? undefined : (value as ControlValue);
  } catch {
    return undefined;
  }
}

const membersOf = (prop: ApiProp) =>
  (prop.values ?? (prop.type ?? "").replace(/^\| /, "").split(" | ")).filter(
    (member) => member !== "null" && member !== "undefined",
  );

function whyInCode(prop: ApiProp): Why | null {
  const type = prop.type ?? "";
  if (/class(name)?$/i.test(prop.name)) return "class";
  if (/^on[A-Z]|^on[a-z]+$/.test(prop.name) || type.includes("=>")) return "callback";
  if (/\bSnippet\b/.test(type)) return "snippet";
  if (prop.bindable || prop.name === "ref") return "binding";
  if (ATTRIBUTE.test(prop.name)) return "attribute";
  return null;
}

// ========================= BOUNDS

/** The next 1, 2 or 5 times a power of ten. */
function round(value: number): number {
  const power = 10 ** Math.floor(Math.log10(value));
  return ([1, 2, 5, 10].find((n) => n * power >= value) ?? 10) * power;
}

export function boundsOf(name: string, fallback: number | undefined): Range {
  if (/opacity/i.test(name)) return [0, 1, 0.05];
  if (/height$/i.test(name) && (fallback ?? 0) >= 100) return [80, 600, 10];
  if (fallback === undefined) return [0, 100, 1];
  if (fallback === 0) return [0, 10, 1];
  const size = Math.abs(fallback);
  const max = round(size * 3);
  const step = !Number.isInteger(fallback) ? (size < 1 ? 0.05 : 0.1) : size >= 100 ? 10 : 1;
  return [fallback < 0 ? -max : 0, max, step];
}

// ========================= CONTROLS

function controlOf(prop: ApiProp, override: Override): Control | null {
  const options = override.options?.[prop.name];
  const own = literal(prop.default);
  const start = override.start?.[prop.name];
  const base: Base = {
    name: prop.name,
    label: override.labels?.[prop.name] ?? words(prop.name),
    section: "props",
    description: prop.description,
    default: own,
    start,
  };
  const says = override.says?.[prop.name] ?? {};
  const choice = (values: ControlValue[]): Control => ({
    ...base,
    kind: "choice",
    options: values.map((value) => ({ value, label: says[String(value)] ?? String(value) })),
    auto: says.auto ?? "Auto",
  });
  if (options) return choice(options);

  const members = membersOf(prop);
  const literals = members.map(literal).filter((value) => value !== undefined);
  if (literals.length && typeof literals[0] !== "boolean") {
    if (!members.includes("number")) return choice(literals);
    if (typeof own === "string" || literals.length > 1) return choice(literals);
  }
  if (members.includes("boolean")) return { ...base, default: own ?? false, kind: "switch" };
  if (members.includes("number")) {
    const known = typeof own === "number" ? own : undefined;
    const [min, max, step] = override.range?.[prop.name] ?? boundsOf(prop.name, known);
    return { ...base, default: known, kind: "number", min, max, step };
  }
  if (!members.includes("string")) return null;
  if (/colou?r\d?$|fill$/i.test(prop.name)) {
    const outside = [start, own].filter(
      (value): value is ControlValue =>
        value !== undefined && !PALETTE.some((option) => option.value === value),
    );
    const extra = [...new Set(outside)].map((value) => ({ value, label: String(value) }));
    return { ...base, kind: "color", options: [...extra, ...PALETTE] };
  }
  return { ...base, kind: "text" };
}

function sampleControls({ sample, labels }: Override): Control[] {
  if (!sample) return [];
  const count = (name: string, label: string, [min, max, start]: Range): Control => ({
    name: `data.${name}`,
    label: labels?.[`data.${name}`] ?? label,
    section: "data",
    kind: "number",
    min,
    max,
    step: 1,
    default: start,
  });
  return [
    count("points", "Points", sample.points),
    ...(sample.series ? [count("series", "Series", sample.series)] : []),
    ...(sample.lines ? [count("lines", "Lines", sample.lines)] : []),
    count("seed", "Seed", [1, 9999, 1]),
  ];
}

/** The part the playable instance spreads its values on. */
const mainPart = (slug: string, parts: ApiPart[]) =>
  parts.find((part) => part.name === overrides[slug]?.part) ?? parts[0];

/** One component's props as controls, plus the props that are written in code. */
export function controlsOf(
  slug: string,
  parts: ApiPart[],
): { controls: Control[]; inCode: InCode[] } {
  const override = overrides[slug] ?? {};
  const rows = new Map(mainPart(slug, parts)?.props.map((prop) => [prop.name, prop]));
  for (const prop of override.add ?? []) rows.set(prop.name, { ...rows.get(prop.name), ...prop });

  const controls = sampleControls(override);
  const inCode: InCode[] = [];
  const order = override.order ?? [];
  const rank = (name: string) => (order.includes(name) ? order.indexOf(name) : order.length);
  const added = new Set(override.add?.map((prop) => prop.name));

  for (const prop of [...rows.values()].sort((a, b) => rank(a.name) - rank(b.name))) {
    const asked = added.has(prop.name) || Boolean(override.options?.[prop.name]);
    const why = override.hide?.includes(prop.name) ? "hidden" : asked ? null : whyInCode(prop);
    const control = why ? null : controlOf(prop, override);
    if (control) controls.push(control);
    else inCode.push({ name: prop.name, type: prop.type ?? "", why: why ?? "data" });
  }
  return { controls, inCode };
}
