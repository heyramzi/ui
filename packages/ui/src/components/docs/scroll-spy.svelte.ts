/**
 * Which heading the reader is in, for a box that scrolls. One spy feeds the
 * side rail and the compact bar, so the two can never disagree.
 */

export type DocHeading = {
  id: string;
  label: string;
  /** 2 or 3. A list with no levels is flat; the edge ticks indent a 3 under its 2. */
  level?: 2 | 3;
};

/**
 * A heading's offset in scroller coordinates. A framed document must supply its own, since
 * its headings live in another document.
 */
export type LocateHeading = (id: string) => number | null;

/** How far below the scroller's top edge a heading counts as "reached" and lands. */
export const READ_LINE = 80;

export class ScrollSpy {
  active = $state("");

  #scroller: HTMLElement | null = null;
  #items: DocHeading[] = [];
  #locate: LocateHeading | undefined;
  #frame = 0;
  /** The heading a click went to, and where the scroll stops for it. */
  #pick: { y: number; reached: boolean } | null = null;

  /** Point the spy at a scroller and a list. Returns the cleanup. */
  attach(scroller: HTMLElement | null, items: DocHeading[], locate?: LocateHeading) {
    this.#scroller = scroller;
    this.#items = items;
    this.#locate = locate;
    this.#pick = null;
    if (!scroller || items.length === 0) {
      this.active = "";
      return () => {};
    }

    const schedule = () => {
      this.#frame ||= requestAnimationFrame(() => {
        this.#frame = 0;
        this.update();
      });
    };
    scroller.addEventListener("scroll", schedule, { passive: true });
    // The reader taking over halfway through a jump.
    const release = () => (this.#pick = null);
    const takeovers = ["wheel", "touchmove", "pointerdown", "keydown"];
    for (const name of takeovers) scroller.addEventListener(name, release, { passive: true });
    const observer = new ResizeObserver(schedule);
    observer.observe(scroller);
    // A document that grows after load (a diagram, a chart) moves every
    // heading below it, so watch the content too.
    for (const child of scroller.children) observer.observe(child);
    this.update();

    return () => {
      scroller.removeEventListener("scroll", schedule);
      for (const name of takeovers) scroller.removeEventListener(name, release);
      observer.disconnect();
      if (this.#frame) cancelAnimationFrame(this.#frame);
      this.#frame = 0;
    };
  }

  topOf(id: string): number | null {
    const scroller = this.#scroller;
    if (!scroller) return null;
    if (this.#locate) return this.#locate(id);
    const el = scroller.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
    if (!el) return null;
    return (
      el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop
    );
  }

  update() {
    const scroller = this.#scroller;
    if (!scroller || this.#items.length === 0) return;
    const y = scroller.scrollTop;
    // A picked heading stays the current one on the way there, and once there until the reader
    // scrolls: near the end of a page it can't reach the read line, so its place says another.
    if (this.#pick) {
      if (Math.abs(y - this.#pick.y) <= 1) this.#pick.reached = true;
      else if (this.#pick.reached) this.#pick = null;
      if (this.#pick) return;
    }
    let current = this.#items[0].id;
    for (const { id, from } of this.#starts()) if (y >= from - 1) current = id;
    this.active = current;
  }

  /**
   * The scroll position each heading becomes current at. The last few may sit too low to ever
   * reach the read line, so they share what's left of the scroll, and the last one takes the end.
   */
  #starts(): { id: string; from: number }[] {
    const scroller = this.#scroller;
    if (!scroller) return [];
    const end = scroller.scrollHeight - scroller.clientHeight;
    if (end <= 0) return [];
    const starts = this.#items.flatMap(({ id }) => {
      const top = this.topOf(id);
      return top === null ? [] : [{ id, from: top - READ_LINE }];
    });
    const reached = starts.filter(({ from }) => from <= end);
    const low = starts.length - reached.length;
    const last = Math.max(0, reached.at(-1)?.from ?? 0);
    return starts.map((start, i) => {
      const step = i - reached.length + 1;
      return step < 1 ? start : { ...start, from: last + ((end - last) * step) / low };
    });
  }

  /** Scroll so the heading lands on the read line, instant under reduced motion. */
  jump(id: string) {
    const scroller = this.#scroller;
    const top = this.topOf(id);
    if (!scroller || top === null) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const end = scroller.scrollHeight - scroller.clientHeight;
    const y = Math.max(0, Math.min(top - READ_LINE, end));
    this.active = id;
    this.#pick = { y, reached: false };
    scroller.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
  }
}
