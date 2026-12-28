import type { Attachment } from "svelte/attachments";

/**
 * Keeps an element where it is on screen while it's in use and `above` changes height: a control
 * that shrinks the preview over it mustn't slide out from under the pointer. The scroll takes the
 * difference, and `above` keeps some height where the page has no scroll left to give.
 */
export const holdSteady =
  (above: () => HTMLElement | undefined): Attachment<HTMLElement> =>
  (panel) => {
    const box = above();
    if (!box) return;
    let last = box.offsetHeight;
    const observer = new ResizeObserver(() => {
      const moved = box.offsetHeight - last;
      last = box.offsetHeight;
      if (!moved || !panel.matches(":hover, :focus-within")) return;
      const short = Math.max(0, -(window.scrollY + moved));
      if (short) {
        last += short;
        box.style.minHeight = `${last}px`;
      }
      window.scrollBy({ top: moved + short, behavior: "instant" });
    });
    observer.observe(box);
    return () => observer.disconnect();
  };
