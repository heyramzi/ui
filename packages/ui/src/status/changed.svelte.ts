import { untrack } from "svelte";

/**
 * True once a value differs from the one it arrived with. A status part moves when its status
 * changes under it, and never because a list, a page or a menu just drew it.
 */
export function changedSinceArrival(read: () => unknown): { readonly current: boolean } {
  const first = untrack(read);
  let changed = $state(false);
  // Before the render, so the new shape is drawn moving and not one frame late.
  $effect.pre(() => {
    if (read() !== first) changed = true;
  });
  return {
    get current() {
      return changed;
    },
  };
}
