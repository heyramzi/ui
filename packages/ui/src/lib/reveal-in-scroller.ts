/**
 * Brings `el` into view inside its own scroller and never moves the page. `scrollIntoView` scrolls
 * every ancestor, so a list mounted far down a page dragged the whole page to it (TSK-5090).
 */
export function revealInScroller(el: HTMLElement, block: "nearest" | "center" = "nearest") {
  let box = el.parentElement;
  while (box && !scrolls(box)) box = box.parentElement;
  if (!box || box === document.body || box === document.documentElement) return;

  const item = el.getBoundingClientRect();
  const view = box.getBoundingClientRect();
  const above = item.top - view.top;
  const below = item.bottom - view.bottom;
  if (above >= 0 && below <= 0) return;
  if (block === "center") box.scrollTop += above - (view.height - item.height) / 2;
  else box.scrollTop += above < 0 ? above : below;
}

const scrolls = (el: HTMLElement) =>
  /auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight;
