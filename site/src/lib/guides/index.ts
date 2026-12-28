import type { Guide, GuideCard } from "#lib/guides/types.js";

/**
 * Every guide, in sidebar order. To add one, write `content/<slug>.ts` and add its entry here: its
 * page, Markdown twin, sidebar row, search row, pager, sitemap and llms.txt lines all follow.
 */
export const guides: GuideCard[] = [
  {
    slug: "",
    title: "Introduction",
    description:
      "One Svelte 5 package holds the parts of an app: buttons and forms, charts, a task board, a chat, an editor and slides. They share one set of tokens, so you set your brand colour once.",
    keywords: ["start", "overview", "docs"],
  },
  {
    slug: "installation",
    title: "Installation",
    description:
      "Add the package, load its styles, draw your first part, then set up light and dark.",
    keywords: ["pnpm", "npm", "bun", "yarn", "setup", "install", "tailwind", "peers", "source"],
  },
  {
    slug: "theming",
    title: "Theming",
    description: "The parts share one set of tokens. Change a token and the whole app follows.",
    keywords: ["brand", "dark mode", "colour", "color", "tokens", "radius", "font", "chart"],
  },
  {
    slug: "accessibility",
    title: "Accessibility",
    description:
      "The parts work with a keyboard and a screen reader. This guide says how, lists what your app still has to do, and shows how to translate a chart.",
    keywords: ["a11y", "keyboard", "focus", "contrast", "motion", "screen reader", "labels"],
  },
];

export const guideHref = (slug: string) => (slug ? `/docs/${slug}` : "/docs");

const content = import.meta.glob<Guide>("./content/*.ts", { import: "default" });

/** A guide and its words, or null for a slug that has no guide. */
export async function loadGuide(slug: string): Promise<{ card: GuideCard; guide: Guide } | null> {
  const card = guides.find((g) => g.slug === slug);
  if (!card) return null;
  const file = `./content/${slug || "introduction"}.ts`;
  if (!content[file]) throw new Error(`guides: "${card.title}" is listed but ${file} is missing`);
  return { card, guide: await content[file]() };
}

export type Inline = { text: string; code?: boolean; href?: string };

/** Splits a guide's text into plain words, `code` and [links](/docs). */
export function inline(text: string): Inline[] {
  const parts: Inline[] = [];
  let at = 0;
  for (const match of text.matchAll(/`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g)) {
    if (match.index > at) parts.push({ text: text.slice(at, match.index) });
    if (match[1] !== undefined) parts.push({ text: match[1], code: true });
    else parts.push({ text: match[2], href: match[3] });
    at = match.index + match[0].length;
  }
  if (at < text.length) parts.push({ text: text.slice(at) });
  return parts;
}
