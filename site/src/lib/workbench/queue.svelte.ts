import { SvelteSet } from "svelte/reactivity";
import type { Origin } from "#lib/origin.js";
import {
  type Grouping,
  GROUPINGS,
  groupKeyOf,
  groupsOf,
  isUnused,
  itemBySlug,
  items,
  originFor,
  titleOf,
} from "#lib/workbench/kit.js";
import type { AtlasItem } from "#lib/workbench/types.js";

/** Where this browser keeps how the list is grouped and what's folded in it. */
const KEY = "ui-workbench-rail";

/** Every group's key, of both groupings. No level shares a name with a family. */
const KEYS = GROUPINGS.flatMap(({ value }) => groupsOf(items, value).map(({ key }) => key));

/** What the browser kept, less anything the kit no longer has. A blocked or broken store holds nothing. */
function kept(): { by: Grouping; opened: string[]; closed: string[] } {
  try {
    const { by, opened, closed } = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return {
      by: by === "family" ? "family" : "level",
      opened: Array.isArray(opened) ? opened.filter((slug) => itemBySlug(slug)) : [],
      closed: Array.isArray(closed) ? KEYS.filter((key) => closed.includes(key)) : [],
    };
  } catch {
    return { by: "level", opened: [], closed: [] };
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
  /** The groups folded shut, by key. */
  #closed: SvelteSet<string>;
  #by = $state<Grouping>("level");

  constructor(unused = false) {
    this.unused = unused;
    const { by, opened, closed } = kept();
    this.#by = by;
    this.#opened = new SvelteSet(opened);
    this.#closed = new SvelteSet(closed);
  }

  #keep() {
    try {
      localStorage.setItem(
        KEY,
        JSON.stringify({ by: this.#by, opened: [...this.#opened], closed: [...this.#closed] }),
      );
    } catch {
      // Storage is blocked or full, so it holds until the page closes.
    }
  }

  /** Whether the list groups by level or by family. */
  get by() {
    return this.#by;
  }
  set by(next) {
    this.#by = next;
    this.#keep();
  }

  isOpen = (slug: string) => this.#opened.has(slug);
  toggle = (slug: string) => {
    if (!this.#opened.delete(slug)) this.#opened.add(slug);
    this.#keep();
  };

  /** A search looks in every group, so it draws them all. */
  isDrawn = (key: string) => this.searching || !this.#closed.has(key);
  toggleGroup = (key: string) => {
    if (!this.#closed.delete(key)) this.#closed.add(key);
    this.#keep();
  };
  /** Whether the group that holds a part is drawn, and the way to open it. */
  isShown = (item: AtlasItem) => this.isDrawn(groupKeyOf(item, this.#by));
  show = (item: AtlasItem) => {
    if (this.#closed.delete(groupKeyOf(item, this.#by))) this.#keep();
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

  /** What the search or the filters leave, folded groups included. */
  groups = $derived(
    groupsOf(
      this.searching
        ? items.filter((item) =>
            `${titleOf(item.slug)} ${item.slug}`.toLowerCase().includes(this.#words),
          )
        : items.filter(this.#picked),
      this.#by,
    ),
  );

  /** The slugs J and K walk from `slug`: the rows as drawn, or the whole kit when nothing matches. */
  walk = (slug: string | undefined): string[] => {
    const all = groupsOf(items, this.#by).flatMap((group) => group.parts);
    const groups = this.groups.length
      ? this.groups.filter((group) => this.isDrawn(group.key))
      : undefined;
    const drawn = (groups?.flatMap((group) => group.parts) ?? all).map((item) => item.slug);
    if (!slug || drawn.includes(slug)) return drawn;
    // A search leads on to its first match. A folded group or a filter leads on from the part's place.
    if (this.searching) return [slug, ...drawn];
    return all.map((item) => item.slug).filter((one) => one === slug || drawn.includes(one));
  };
}
