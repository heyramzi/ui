import { SvelteSet } from "svelte/reactivity";
import type { Origin } from "#lib/origin.js";
import { isUnused, itemBySlug, items, levelsOf, originFor, titleOf } from "#lib/workbench/kit.js";
import { LAYERS, type AtlasItem, type Layer } from "#lib/workbench/types.js";

/** Where this browser keeps what's folded in the list. */
const KEY = "ui-workbench-rail";

/** What the browser kept, less anything the kit no longer has. A blocked or broken store holds nothing. */
function kept(): { opened: string[]; closed: Layer[] } {
  try {
    const { opened, closed } = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return {
      opened: Array.isArray(opened) ? opened.filter((slug) => itemBySlug(slug)) : [],
      closed: Array.isArray(closed) ? LAYERS.filter((layer) => closed.includes(layer)) : [],
    };
  } catch {
    return { opened: [], closed: [] };
  }
}

/** The list the rail shows, which J and K walk. */
export class Queue {
  query = $state("");
  origin = $state<Origin | "all">("all");
  /** Keeps only what no app uses. */
  unused = $state(false);

  /** The rows that show what they're built from and what uses them. */
  #opened: SvelteSet<string>;
  /** The levels folded shut. */
  #closed: SvelteSet<Layer>;

  constructor(unused = false) {
    this.unused = unused;
    const { opened, closed } = kept();
    this.#opened = new SvelteSet(opened);
    this.#closed = new SvelteSet(closed);
  }

  #keep() {
    try {
      localStorage.setItem(
        KEY,
        JSON.stringify({ opened: [...this.#opened], closed: [...this.#closed] }),
      );
    } catch {
      // Storage is blocked or full, so it holds until the page closes.
    }
  }

  isOpen = (slug: string) => this.#opened.has(slug);
  toggle = (slug: string) => {
    if (!this.#opened.delete(slug)) this.#opened.add(slug);
    this.#keep();
  };

  /** A search looks in every level, so it draws them all. */
  isDrawn = (layer: Layer) => this.searching || !this.#closed.has(layer);
  toggleLevel = (layer: Layer) => {
    if (!this.#closed.delete(layer)) this.#closed.add(layer);
    this.#keep();
  };
  openLevel = (layer: Layer) => {
    if (this.#closed.delete(layer)) this.#keep();
  };

  /** How many of the Filter menu's sections are set, and the way back to none. */
  narrowed = $derived(Number(this.origin !== "all") + Number(this.unused));
  widen = () => {
    this.origin = "all";
    this.unused = false;
  };

  #words = $derived(this.query.trim().toLowerCase());
  searching = $derived(this.#words !== "");

  #picked = (item: AtlasItem) =>
    (this.origin === "all" || originFor(item).origin === this.origin) &&
    (!this.unused || isUnused(item));

  /** What the search or the filters leave, folded levels included. */
  levels = $derived(
    levelsOf(
      this.searching
        ? items.filter((item) =>
            `${titleOf(item.slug)} ${item.slug}`.toLowerCase().includes(this.#words),
          )
        : items.filter(this.#picked),
    ),
  );

  /** The slugs J and K walk from `slug`: the rows as drawn, or the whole kit when nothing matches. */
  walk = (slug: string | undefined): string[] => {
    const levels = this.levels.length
      ? this.levels.filter((l) => this.isDrawn(l.layer))
      : undefined;
    const drawn = (levels?.flatMap((level) => level.parts) ?? items).map((item) => item.slug);
    if (!slug || drawn.includes(slug)) return drawn;
    // A search leads on to its first match. A folded level or a filter leads on from the part's place.
    if (this.searching) return [slug, ...drawn];
    return items.map((item) => item.slug).filter((one) => one === slug || drawn.includes(one));
  };
}
