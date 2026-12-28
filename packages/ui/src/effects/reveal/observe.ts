import type { Action } from "svelte/action";
import type { Attachment } from "svelte/attachments";
import type { InViewActionOptions } from "#src/effects/reveal/types.js";

/** The fraction of a block that shows before it counts as seen. */
const AMOUNT = 0.1;

/**
 * Calls `onChange(true)` once `amount` of `el` shows, then stops watching. Until then it calls
 * `onChange(false)` while no part of `el` is on screen.
 */
function observeInView(
  el: Element,
  amount: number,
  onChange: (inView: boolean) => void,
): () => void {
  if (typeof IntersectionObserver === "undefined") {
    onChange(true);
    return () => {};
  }

  // A block taller than the window can never show half of itself, so the fraction is of
  // whichever is smaller. Without this a long block asked for 0.4 never arrived.
  const height = el.getBoundingClientRect().height;
  const share = height > window.innerHeight ? (amount * window.innerHeight) / height : amount;

  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[entries.length - 1];
      if (!entry.isIntersecting) return onChange(false);
      if (entry.intersectionRatio < share) return;
      observer.disconnect();
      onChange(true);
    },
    { threshold: [0, share] },
  );

  observer.observe(el);
  return () => observer.disconnect();
}

/**
 * Holds a block back only once it's known to be off screen, then lets it in when it scrolls into
 * view. What's already on screen has played from CSS alone, so nothing waits for this script.
 */
export const revealOnScroll: Attachment<HTMLElement> = (node) =>
  observeInView(node, AMOUNT, (inView) => {
    node.dataset.reveal = inView ? "in" : "out";
  });

/**
 * Svelte action that calls `onEnter` once, when the node scrolls into view. The callback is read
 * when it fires, so a `use:onInView={...}` update swaps it.
 */
export const onInView: Action<HTMLElement, InViewActionOptions | undefined> = (node, initial) => {
  let options = initial ?? {};

  const stop = observeInView(node, options.amount ?? AMOUNT, (inView) => {
    if (inView) options.onEnter?.();
  });

  return {
    update(next) {
      options = next ?? {};
    },
    destroy: stop,
  };
};
