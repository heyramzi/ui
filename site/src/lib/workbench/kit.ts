import { defineStatuses } from "@heyramzi/ui/status";
import type { Tone } from "@heyramzi/ui/lib/tone.js";
import { cards, sectionById } from "#lib/nav.js";
import { originOf } from "#lib/origin.js";
import approved from "#lib/workbench/approved.json";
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

/** The rail's groups, in the site's order: each one is the job its parts do. */
const GROUPS = [
  "Tokens",
  "Actions",
  "Feedback",
  "Data display",
  "Layout",
  "Inputs",
  "Overlays",
  "Navigation",
  "Effects",
  "Charts",
  "Chat",
  "Work",
  "Surfaces",
] as const;
type Group = (typeof GROUPS)[number];

/** The site sections that are one group here, whatever their categories. */
const SECTION_GROUP: Record<string, Group | undefined> = {
  foundations: "Tokens",
  effects: "Effects",
  charts: "Charts",
};
const isGroup = (title: string): title is Group => GROUPS.some((group) => group === title);

function groupOf(item: AtlasItem): Group {
  const card = placed.get(item.slug);
  if (!card) return "Surfaces";
  const whole = SECTION_GROUP[card.section];
  if (whole) return whole;
  if (card.category === "Agents") return "Chat";
  // The site's small block categories (Editor, Slides, Canvas) are each a surface.
  return isGroup(card.category) ? card.category : "Surfaces";
}

/** Parts by the job they do. The layer is a fact about one part, so its own header says it. */
export const groupsOf = (parts: AtlasItem[]) =>
  GROUPS.map((title) => ({
    title,
    parts: parts.filter((item) => groupOf(item) === title),
  })).filter((group) => group.parts.length);

const siteOrder = new Map(cards.map((card, index) => [card.slug, index]));
const orderOf = (item: AtlasItem) => siteOrder.get(item.slug) ?? cards.length;

/** Every component in the order the rail lists it, which J and K walk. */
export const items: AtlasItem[] = groupsOf(
  atlas.items.toSorted((a, b) => orderOf(a) - orderOf(b)),
).flatMap(({ parts }) => parts);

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

/** One part's level, in a row. */
export const LAYER_ONE = {
  token: "Token",
  atom: "Atom",
  molecule: "Molecule",
  organism: "Organism",
} as const;

/** Parts by level, tokens first. A level only builds on the ones before it. */
export const levelsOf = (parts: AtlasItem[]) =>
  LAYERS.map((layer) => ({
    title: LAYER_TITLE[layer],
    means: LAYER_MEANS[layer],
    parts: parts.filter((item) => item.layer === layer),
  })).filter((group) => group.parts.length);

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

/** The ring stays faint: a column of them in full grey drowns the few marks that say something. */
export const states = defineStatuses({
  unreviewed: {
    label: "To review",
    variant: "open",
    color: "color-mix(in oklab, var(--color-muted-foreground) 55%, transparent)",
  },
  approved: { label: "Approved", tone: "success", variant: "completed" },
  // A third, since a half-filled disc reads as a switch.
  changed: { label: "Changed", tone: "warning", variant: "progress", progress: 1 / 3 },
});
export type State = "unreviewed" | "approved" | "changed";

/** What each mark in the list means, in words. */
export const STATE_HINT: Record<State, string> = {
  unreviewed: "not reviewed yet",
  approved: "approved",
  changed: "its code changed since it was approved",
};

/** Each approval given in chat, with the hash of the code it was given to. */
const approvals: Record<string, string | undefined> = approved;
/** Read from `approved.json` alone, which `site/scripts/approve.ts` writes. */
export function stateOf(item: AtlasItem): State {
  const hash = approvals[item.slug];
  if (hash === undefined) return "unreviewed";
  return hash === item.hash ? "approved" : "changed";
}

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

export const componentUrl = (slug: string) => `/workbench?c=${slug}`;
