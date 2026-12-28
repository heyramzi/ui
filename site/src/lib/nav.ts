import { SHADCN_DEMOS } from "#lib/shadcn-demos/index.js";
import { meta } from "#lib/registry-meta.js";
import { sections, type PageLink } from "#lib/nav-sections.js";

export type Icon =
  | "area"
  | "line"
  | "bar"
  | "pie"
  | "ring"
  | "funnel"
  | "waterfall"
  | "heatmap"
  | "treemap"
  | "sankey"
  | "radar"
  | "radialbar"
  | "scatter"
  | "gauge"
  | "activity"
  | "dashboard"
  | "hash"
  | "spline"
  | "click"
  | "tag"
  | "form"
  | "square"
  | "tabs"
  | "move"
  | "sparkles"
  | "type"
  | "kanban"
  | "list"
  | "gantt"
  | "dot"
  | "statusicon"
  | "avatar"
  | "cast"
  | "deck"
  | "spotlight"
  | "compare"
  | "beam"
  | "animate"
  | "reveal"
  | "dialog"
  | "accordion"
  | "select"
  | "avataricon"
  | "prompt"
  | "conversation"
  | "thinking"
  | "typing"
  | "brand"
  | "testimonial"
  | "reviewpage"
  | "inbox"
  | "sidepanel"
  | "editor";

export { sections } from "#lib/nav-sections.js";
export type { Category, PageLink, Section } from "#lib/nav-sections.js";

/**
 * What every page knows about a demo without loading it. `demo` is the file `registry.ts` loads
 * on the demo's own page, relative to `site/src/lib`.
 */
export type Card = {
  slug: string;
  title: string;
  section: string;
  category: string;
  icon: Icon;
  description: string;
  /** Preview canvas minimum height, px. */
  height?: number;
  demo: string;
};

/** Where each slug sits, read off `sections`. */
const placement = new Map<string, { section: string; category: string }>();
for (const section of sections) {
  for (const category of section.categories) {
    for (const item of category.items) {
      if (typeof item !== "string") continue;
      if (placement.has(item)) throw new Error(`nav: "${item}" is placed twice in sections`);
      placement.set(item, { section: section.id, category: category.title });
    }
  }
}

const place = (slug: string) => {
  const found = placement.get(slug);
  if (!found) throw new Error(`nav: demo "${slug}" has no place in sections`);
  return found;
};

const written: Card[] = Object.keys(meta).map((slug) => ({
  slug,
  ...meta[slug],
  ...place(slug),
  demo: `./demos/${slug}.svelte`,
}));

/** shadcn titles its demos in Title Case; the site is in sentence case (DESIGN.md). */
const sentenceCase = (title: string) =>
  title.replace(/(?<=\s)[A-Z](?=[a-z])/g, (letter) => letter.toLowerCase());

/**
 * The other shadcn primitives, with upstream's demos: `pnpm sync:shadcn` writes the list, so a
 * primitive reaches the site by being synced, never typed here.
 */
const primitives: Card[] = SHADCN_DEMOS.filter((demo) => !(demo.name in meta)).map((demo) => ({
  slug: demo.name,
  title: sentenceCase(demo.title),
  ...place(demo.name),
  icon: "square",
  description: demo.note || `The ${sentenceCase(demo.title)} primitive.`,
  height: 280,
  demo: `./shadcn-demos/${demo.name}.svelte`,
}));

const all = new Map([...written, ...primitives].map((c) => [c.slug, c]));

/** Every demo, in sidebar order. */
export const cards: Card[] = [...placement.keys()].map((slug) => {
  const card = all.get(slug);
  if (!card) throw new Error(`nav: sections place "${slug}", which has no demo`);
  return card;
});

export const cardBySlug = (slug: string) => cards.find((c) => c.slug === slug);

/** A slug the sections place, which the checks above already proved has a demo. */
export const cardOf = (slug: string): Card => {
  const card = cardBySlug(slug);
  if (!card) throw new Error(`nav: no demo for "${slug}"`);
  return card;
};

export const sectionById = (id: string) => sections.find((s) => s.id === id);

/** The anchor a category heading carries on its section page. */
export const categoryId = (title: string) => title.toLowerCase().replaceAll(" ", "-");

/** A sidebar row's link and label, whether it's a demo or a page. */
export const itemLink = (item: string | PageLink): PageLink =>
  typeof item === "string" ? { title: cardOf(item).title, href: `/components/${item}` } : item;
