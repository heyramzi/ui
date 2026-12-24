import type { Component } from "svelte";
import type { Entry } from "#lib/registry.js";
import { slidesAsMarkup } from "#lib/slides-examples.js";

/** What a full page says about itself, on the page and on its tile in the section grid. */
type PageMeta = { title: string; from: string; blurb: string };

/** The blocks that need a whole page to show, by route. `nav.ts` places each one in a section. */
export const pages = {
  "/work": {
    title: "Task app",
    from: "@heyramzi/ui/work",
    blurb:
      "One set of tasks as a board, a list or a gantt, plus status badges, dots and icons from one config.",
  },
  "/onboarding": {
    title: "Page tour",
    from: "@heyramzi/ui/onboarding",
    blurb:
      "A lit element and a short card per step, shown once per page, with replay and a bottom sheet on a phone.",
  },
  "/slides": {
    title: "Deck and presenter",
    from: "@heyramzi/ui/slides",
    blurb: "Decks on a fixed canvas that scales to any screen. Press O for the overview.",
  },
} satisfies Record<string, PageMeta>;

type Demo = {
  file: string;
  load: () => Promise<{ default: Component }>;
  source: () => Promise<string>;
};

const raw = import.meta.glob<string>("./demos/pages/*.svelte", {
  query: "?raw",
  import: "default",
});

const demos: Record<keyof typeof pages, Demo> = {
  "/work": {
    file: "./demos/pages/work.svelte",
    load: () => import("#lib/demos/pages/work.svelte"),
    source: () => raw["./demos/pages/work.svelte"](),
  },
  "/onboarding": {
    file: "./demos/pages/onboarding.svelte",
    load: () => import("#lib/demos/pages/onboarding.svelte"),
    source: () => raw["./demos/pages/onboarding.svelte"](),
  },
  // The deck demo pulls its slides from a site file, so Copy hands over the short example.
  "/slides": {
    file: "./demos/pages/slides.svelte",
    load: () => import("#lib/demos/pages/slides.svelte"),
    source: async () => slidesAsMarkup,
  },
};

const isPage = (href: string): href is keyof typeof pages => href in pages;

/** A page as an entry, so its tile previews and copies like any other part. */
export async function loadPage(href: string, section: string, category: string): Promise<Entry> {
  if (!isPage(href)) throw new Error(`pages: "${href}" is in nav.ts but not in pages.ts`);
  const demo = demos[href];
  const [mod, source] = await Promise.all([demo.load(), demo.source()]);
  return {
    slug: href.slice(1),
    title: pages[href].title,
    description: pages[href].blurb,
    section,
    category,
    icon: "square",
    demo: demo.file,
    component: mod.default,
    source: source.trim(),
    sourceFiles: [],
  };
}
