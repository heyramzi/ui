import { Flag } from "phosphor-svelte";
import { defineStatuses } from "@heyramzi/ui/status";
import type { Tone } from "@heyramzi/ui/lib/tone.js";
import { cards, sectionById } from "#lib/nav.js";
import { originOf } from "#lib/origin.js";
import json from "#lib/workbench/atlas.json";
import { LAYERS, type Atlas, type AtlasItem, type Finding } from "#lib/workbench/types.js";
import usage from "#lib/workbench/usage.json";

export const atlas = json as Atlas;

export const isOurs = (item: AtlasItem) => originOf(item).origin === "ours";

/** The two halves of a layer. A shadcn part has an upstream to follow, and ours has none. */
export const HALVES = [
  { key: "shadcn", title: "From shadcn", holds: (item: AtlasItem) => !isOurs(item) },
  { key: "ours", title: "Made by us", holds: isOurs },
] as const;

const placed = new Map(cards.map((card) => [card.slug, card]));
/** The family a part of ours belongs to: its section on the site, or its category among the blocks. */
function libraryOf(item: AtlasItem): string {
  const card = placed.get(item.slug);
  if (!card) return "Other";
  return card.section === "blocks" ? card.category : (sectionById(card.section)?.title ?? "Other");
}

/** Parts of ours by library, in the site's order. */
export function librariesOf(own: AtlasItem[]) {
  const libraries = new Map<string, AtlasItem[]>();
  for (const item of own) {
    const title = libraryOf(item);
    libraries.set(title, [...(libraries.get(title) ?? []), item]);
  }
  return [...libraries].map(([title, parts]) => ({ title, parts }));
}

/** Every component in the order it's reviewed: by layer, shadcn's parts then ours by library, in the site's order. */
export const items: AtlasItem[] = LAYERS.flatMap((layer) => {
  const own = atlas.items.filter((item) => item.layer === layer);
  return HALVES.flatMap((half) => {
    const held = own.filter(half.holds);
    return half.key === "ours" ? librariesOf(held).flatMap(({ parts }) => parts) : held;
  });
});

const bySlug = new Map(items.map((item) => [item.slug, item]));
export const itemBySlug = (slug: string) => bySlug.get(slug);

const origins = new Map(items.map((item) => [item.slug, originOf(item)]));
/** Whether a component is shadcn's, shadcn's with our changes, or ours. */
export const originFor = (item: AtlasItem) => origins.get(item.slug) ?? originOf(item);

const titles = new Map(cards.map((card) => [card.slug, card.title]));
export const titleOf = (slug: string) => titles.get(slug) ?? slug;

export const LAYER_TITLE = {
  token: "Tokens",
  atom: "Atoms",
  molecule: "Molecules",
  organism: "Organisms",
} as const;

/** What puts a component in its layer: the job it does, never what it's built from. */
export const LAYER_MEANS = {
  token: "the shared values",
  atom: "one control, one job",
  molecule: "several parts together",
  organism: "a whole surface",
} as const;

export const plural = (count: number, one: string, many = `${one}s`) =>
  `${count} ${count === 1 ? one : many}`;

const appCounts: Record<string, number | undefined> = usage;
/** How many apps use a component. A token page has no count. */
export const appsOf = (item: AtlasItem) => appCounts[item.slug];
export const isUnused = (item: AtlasItem) => appsOf(item) === 0;

/** The ring stays faint: 133 of them in full grey drown the few states that say something. */
export const states = defineStatuses({
  unreviewed: {
    label: "To review",
    variant: "open",
    color: "color-mix(in oklab, var(--color-muted-foreground) 55%, transparent)",
  },
  approved: { label: "Approved", tone: "success", variant: "completed" },
  flagged: { label: "Flagged", tone: "destructive", icon: Flag },
  changed: { label: "Changed", tone: "warning", variant: "progress", progress: 0.5 },
});

export const SEVERITIES = ["high", "medium", "low"] as const;
export const SEVERITY: Record<Finding["severity"], { title: string; tone: Tone }> = {
  high: { title: "High", tone: "destructive" },
  medium: { title: "Medium", tone: "warning" },
  low: { title: "Low", tone: "neutral" },
};

/** The worst severity among a component's findings. */
export const worstOf = (findings: Finding[]) =>
  SEVERITIES.find((severity) => findings.some((f) => f.severity === severity));

const RULE_TITLE: Record<string, string> = {
  "layer-up": "Imports a higher layer",
  "skips-atom": "Skips an atom",
  "organism-pill": "Pill in an organism",
};
/** `raw-type-size` reads as "Raw type size". */
export const ruleTitle = (rule: string) =>
  RULE_TITLE[rule] ?? rule[0].toUpperCase() + rule.slice(1).replaceAll("-", " ");

export const fileName = (path: string) => path.slice(path.lastIndexOf("/") + 1);

/** The source on GitHub, at a line if there is one. */
export const sourceUrl = (file: string, line?: number) =>
  `https://github.com/heyramzi/ui/blob/main/${file}${line ? `#L${line}` : ""}`;

export const reviewUrl = (slug: string) => `/workbench?c=${slug}`;
