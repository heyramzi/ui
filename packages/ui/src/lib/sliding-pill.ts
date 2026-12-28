import type { Attachment } from "svelte/attachments";

/** The travelling highlight behind the active tab. Attach it to a span inside the list. */

// WHY attach to the pill, not the list: the pill finds its list via
// `parentElement`, so any strip that renders one span gets the motion.

// WHY measure: the active item's width is its label. The selector covers the
// ways a strip marks it: a tab, a nav link, a pressed button, a bits-ui toggle group item.

// A strip whose items don't fill its height (a pager) reads `--pill-top` and `--pill-height`.

// Per transitions.dev `tabs-sliding`: first paint and resizes write the
// position with the transition off, so the pill snaps in instead of flying.
const ACTIVE =
  '[data-state="active"],[aria-current="page"],[aria-pressed="true"],[data-state="on"]';

export const slidingPill: Attachment<HTMLElement> = (pill) => {
  const list = pill.parentElement;
  if (!list) return;

  let settled = false;
  let at = "";

  // A strip wider than its place scrolls, and 32px more shows there is another tab that way.
  // Tabs scrolls its own list. Segmented scrolls the box around its track, so the look goes up.
  const reveal = (active: HTMLElement, animate: boolean) => {
    let box: HTMLElement | null | undefined = list;
    while (box && box.scrollWidth <= box.clientWidth)
      box = box.parentElement?.closest<HTMLElement>(".no-scrollbar");
    if (!box) return;
    const before = active.getBoundingClientRect().left - box.getBoundingClientRect().left - 32;
    const after = before + active.offsetWidth + 64 - box.clientWidth;
    const by = before < 0 ? before : Math.max(after, 0);
    if (by === 0) return;
    const still = !animate || matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollBy({ left: by, behavior: still ? "instant" : "smooth" });
  };

  const move = (chosen: boolean) => {
    const active = list.querySelector<HTMLElement>(ACTIVE);
    if (!active) {
      pill.style.opacity = "0";
      return;
    }
    // A key press is answered at once (DESIGN.md rule 6). Only a pointer's choice travels.
    const animate = chosen && !active.matches(":focus-visible");
    pill.style.opacity = "1";
    // A choice that also resizes the list fires both observers, and the second would snap
    // the pill mid-slide.
    const target = `${active.offsetLeft},${active.offsetTop},${active.offsetWidth},${active.offsetHeight}`;
    if (target === at) return;
    at = target;
    reveal(active, animate);
    pill.style.setProperty("--pill-top", `${active.offsetTop}px`);
    pill.style.setProperty("--pill-height", `${active.offsetHeight}px`);
    if (animate) {
      pill.style.transform = `translateX(${active.offsetLeft}px)`;
      pill.style.width = `${active.offsetWidth}px`;
      return;
    }
    // Suspend, write, reflow, restore. Without the reflow the browser
    // coalesces the two writes and the snap animates anyway.
    pill.style.transition = "none";
    pill.style.transform = `translateX(${active.offsetLeft}px)`;
    pill.style.width = `${active.offsetWidth}px`;
    void pill.offsetWidth;
    pill.style.transition = "";
  };

  // Position first, THEN hand the highlight over. Swapped, one frame draws both
  // the trigger's own background and a zero-width pill: a flicker on hydration.
  move(false);
  list.dataset.pill = "on";
  settled = true;

  // The selection lives in an attribute bits-ui owns, and a badge arriving
  // changes a trigger's width without any attribute changing.
  const attributes = new MutationObserver(() => move(settled));
  attributes.observe(list, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["data-state", "aria-current", "aria-pressed"],
  });

  // A list that reflows (a rail collapsing, a font landing) re-measures
  // without motion: nothing was chosen, so nothing should travel.
  const resize = new ResizeObserver(() => move(false));
  resize.observe(list);

  return () => {
    attributes.disconnect();
    resize.disconnect();
    delete list.dataset.pill;
  };
};
