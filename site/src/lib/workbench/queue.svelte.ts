import type { Origin } from "#lib/origin.js";
import { items, originFor, titleOf } from "#lib/workbench/kit.js";
import type { AtlasItem } from "#lib/workbench/types.js";
import type { Verdicts } from "#lib/workbench/verdicts.svelte.js";

export type Filter = "all" | "left" | "flagged";

/** The list the rail shows, which J and K walk. */
export class Queue {
  query = $state("");
  filter = $state<Filter>("all");
  origin = $state<Origin | "all">("all");
  readonly #verdicts: Verdicts;
  readonly #current: () => string | undefined;

  constructor(verdicts: Verdicts, current: () => string | undefined) {
    this.#verdicts = verdicts;
    this.#current = current;
  }

  /** A verdict given to older code is to give again. */
  isLeft = (item: AtlasItem) => ["unreviewed", "changed"].includes(this.#verdicts.stateOf(item));

  left = $derived.by(() => items.filter(this.isLeft));
  flagged = $derived.by(() => items.filter((item) => this.#verdicts.stateOf(item) === "flagged"));

  /** How many of the Filter menu's sections are set, and the way back to none. */
  narrowed = $derived(this.origin === "all" ? 0 : 1);
  widen = () => {
    this.origin = "all";
  };

  #picked = (item: AtlasItem) => this.origin === "all" || originFor(item).origin === this.origin;

  /** What each filter holds among what the Filter menu keeps. */
  counts = $derived.by(() => ({
    left: this.left.filter(this.#picked).length,
    flagged: this.flagged.filter(this.#picked).length,
  }));

  /** The one on stage stays listed after its verdict takes it out of the filter. */
  shown = $derived.by(() => {
    const query = this.query.trim().toLowerCase();
    if (query)
      return items.filter((item) =>
        `${titleOf(item.slug)} ${item.slug}`.toLowerCase().includes(query),
      );
    const picked = items.filter(this.#picked);
    if (this.filter === "all") return picked;
    const kept = this.filter === "left" ? this.left : this.flagged;
    return picked.filter((item) => kept.includes(item) || item.slug === this.#current());
  });
}
