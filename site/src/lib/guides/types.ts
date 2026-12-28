import type { A11yNote } from "#lib/a11y-notes.js";

/**
 * One piece of a guide. Text takes `code` in backticks and [links](/docs), and nothing else.
 * `GuideBlocks.svelte` draws each piece and `markdown.ts` writes it, so a new kind goes in both.
 */
export type Block =
  | string
  | { list: string[] }
  /** `title` is the file the code goes in. */
  | { code: string; lang: "bash" | "css" | "svelte" | "typescript"; title?: string }
  /** Packages to add, with a tab per package manager. */
  | { install: string }
  | { keys: NonNullable<A11yNote["keys"]> }
  | { table: { head: string[]; rows: string[][] } }
  | { links: { title: string; href: string; text: string }[] };

/** A guide's words. A file in `content/` exports one as its default. */
export type Guide = { sections: { id: string; title: string; body: Block[] }[] };

/** What the sidebar, search, the sitemap and llms.txt know about a guide without loading it. */
export type GuideCard = {
  /** The last part of its address. Empty for the introduction, which is `/docs` itself. */
  slug: string;
  title: string;
  /** The line under the title, in search results and in llms.txt. */
  description: string;
  /** Other words someone might search for. */
  keywords: string[];
};
