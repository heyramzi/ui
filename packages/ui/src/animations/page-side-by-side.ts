import { tokenMs } from "#src/lib/motion.js";

const sliding = new WeakMap<Element, { motion: Animation; direction: number }>();

/**
 * The incoming half of `page-side-by-side.css`, for pages a click replaces rather than hides: the
 * days of a month. `direction` is 1 for the next page and -1 for the one before.
 */
// A click during a slide redraws the pages, so the new ones pick it up where it is. A fast run of
// clicks is then one slide at a time, and it never starts over or queues.
export function slidePages(root: Element, pages: Iterable<Element>, direction: 1 | -1): void {
  const last = sliding.get(root);
  const under = last?.motion.playState === "running" ? last : undefined;
  const from = under?.direction ?? direction;
  const duration = tokenMs(root, "--page-slide-dur", 200);
  const easing =
    getComputedStyle(root).getPropertyValue("--page-slide-ease").trim() ||
    "cubic-bezier(0.22, 1, 0.36, 1)";
  const move = matchMedia("(prefers-reduced-motion: reduce)").matches
    ? {}
    : {
        translate: `calc(var(--page-slide-distance, 8px) * ${from})`,
        filter: "blur(var(--page-blur, 3px))",
      };

  for (const page of pages) {
    const motion = page.animate([{ opacity: 0, ...move }, {}], { duration, easing });
    if (under) motion.currentTime = under.motion.currentTime;
    sliding.set(root, { motion, direction: from });
  }
}
