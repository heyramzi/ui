import type { AtlasItem } from "#lib/workbench/types.js";
import lock from "../../../packages/ui/.upstream/transitions.lock.json";

/** Where a part's idea came from: the original's name, who made it, and its page. */
export type Credit = { name: string; by: string; href: string };

const transitions = lock.entries as Record<string, { name: string; local: string | null }>;

/** Jakub Antalík's original of one motion, by its slug on transitions.dev. */
export const transitionCredit = (slug: string): Credit => ({
  name: transitions[slug]?.name ?? slug,
  by: "Jakub Antalík",
  href: `https://transitions.dev/transitions/${slug}/`,
});

/** The original of the motion a demo card imports, read off its import line. */
export function creditOfImport(line: string | undefined): Credit | undefined {
  const file = line?.match(/(?:animations|components)\/([\w-]+)/)?.[1];
  if (!file) return;
  const found = Object.entries(transitions).find(
    ([, { local }]) => local?.match(/^(?:animations|components)\/([\w-]+)/)?.[1] === file,
  );
  return found && transitionCredit(found[0]);
}

const jakub = (name: string, folder: string): Credit => ({
  name,
  by: "Jakub Antalík",
  href: `https://github.com/Jakubantalik/Libraries.dev/tree/main/packages/${folder}`,
});
const motionPrimitives = (name: string, slug: string): Credit => ({
  name,
  by: "motion-primitives",
  href: `https://motion-primitives.com/docs/${slug}`,
});
const magicUi = (name: string, slug: string): Credit => ({
  name,
  by: "Magic UI",
  href: `https://magicui.design/docs/components/${slug}`,
});

const bklit = (name: string, path: string): Credit => ({
  name,
  by: "Bklit UI",
  href: `https://bklit.com/docs/${path}`,
});

const aiElements = (name: string, slug: string): Credit => ({
  name,
  by: "Vercel's AI Elements",
  href: `https://elements.ai-sdk.dev/components/${slug}`,
});

/** The parts that started as someone's component, by page. shadcn's are on `originOf`. */
export const PART_CREDIT: Record<string, Credit | undefined> = {
  "border-beam": jakub("Border beam", "border-beam"),
  "image-reveal": jakub("img-fx", "img-fx"),
  "agent-avatar": jakub("Bot avatars", "bot-avatars"),
  "agent-cast": jakub("Bot avatars", "bot-avatars"),
  "text-effect": motionPrimitives("Text effect", "text-effect"),
  "in-view": motionPrimitives("In view", "in-view"),
  "animated-group": motionPrimitives("Animated group", "animated-group"),
  magnetic: motionPrimitives("Magnetic", "magnetic"),
  "progressive-blur": motionPrimitives("Progressive blur", "progressive-blur"),
  "image-comparison": motionPrimitives("Image comparison", "image-comparison"),
  marquee: magicUi("Marquee", "marquee"),
  "magic-card": magicUi("Magic card", "magic-card"),
  "animated-beam": magicUi("Animated beam", "animated-beam"),
  "interactive-hover-button": magicUi("Interactive hover button", "interactive-hover-button"),
  "area-chart": bklit("Dither, patterns, backdrop, date pill and light entrance", "utility/dither"),
  "bar-chart": bklit("Dither, patterns and backdrop", "utility/dither"),
  "ring-chart": bklit("Dither, patterns and particle entrance", "utility/dither"),
  "donut-chart": bklit("Dither, patterns and particle entrance", "utility/dither"),
  "line-chart": bklit("Backdrop, date pill and light entrance", "utility/background"),
  "time-series-chart": bklit("Date pill", "components/line-chart"),
  "funnel-chart": bklit("Funnel chart and particle entrance", "components/funnel-chart"),
  "waterfall-chart": bklit("Waterfall chart", "components/waterfall-chart"),
  "heatmap-chart": bklit("Heatmap chart", "components/heatmap-chart"),
  "treemap-chart": bklit("Treemap chart", "components/treemap-chart"),
  "sankey-chart": bklit("Sankey chart", "components/sankey-chart"),
  "radar-chart": bklit("Radar chart", "components/radar-chart"),
  "radial-bar-chart": bklit("Radial chart", "components/radial-chart"),
  "scatter-chart": bklit("Scatter chart", "components/scatter-chart"),
  "ai-prompt": aiElements("Prompt input", "prompt-input"),
  suggestion: aiElements("Suggestion", "suggestion"),
  confirmation: aiElements("Confirmation", "confirmation"),
  spotlight: {
    name: "Spotlight",
    by: "Aceternity UI",
    href: "https://ui.aceternity.com/components/spotlight",
  },
  "shader-gradient": {
    name: "Shader gradient",
    by: "ruucm",
    href: "https://github.com/ruucm/shadergradient",
  },
};

/** Every original behind a part: the component it started from, then each motion it uses. */
export function creditsOf(item: AtlasItem, shadcnDocs: string | undefined): Credit[] {
  const part = PART_CREDIT[item.slug];
  return [
    ...(shadcnDocs ? [{ name: "Component", by: "shadcn", href: shadcnDocs }] : []),
    ...(part ? [part] : []),
    ...item.motionFrom.map(transitionCredit),
  ];
}
