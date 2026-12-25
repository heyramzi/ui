import { items, titleOf } from "#lib/workbench/kit.js";
import type { AtlasItem } from "#lib/workbench/types.js";
import type { Verdicts } from "#lib/workbench/verdicts.svelte.js";

export type Filter = "all" | "left" | "flagged";

/** The list the rail shows, which J and K walk. */
export class Queue {
  query = $state("");
  filter = $state<Filter>("all");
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

  /** The one on stage stays listed after its verdict takes it out of the filter. */
  shown = $derived.by(() => {
    const query = this.query.trim().toLowerCase();
    if (query)
      return items.filter((item) =>
        `${titleOf(item.slug)} ${item.slug}`.toLowerCase().includes(query),
      );
    if (this.filter === "all") return items;
    const kept = this.filter === "left" ? this.left : this.flagged;
    return items.filter((item) => kept.includes(item) || item.slug === this.#current());
  });
}
