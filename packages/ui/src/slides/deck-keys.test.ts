import { afterEach, describe, expect, it } from "vite-plus/test";
import { flushSync, mount, unmount } from "svelte";
import Deck from "#src/slides/Deck.svelte";
import { gridBoxes } from "#src/slides/layout.js";

let app: ReturnType<typeof mount> | null = null;

/* An empty registry draws each slide as its "unknown type" fallback, enough to page through. */
const slides = ["one", "two", "three"].map((id) => ({ id, type: "plain", content: null }));

function mountDeck() {
  app = mount(Deck, {
    target: document.body.appendChild(document.createElement("div")),
    props: { id: "keys", title: "Keys", slides, registry: {} },
  });
  flushSync();
}

afterEach(() => {
  if (app) unmount(app);
  app = null;
  document.body.innerHTML = "";
});

const said = () => document.querySelector(".deck__sr")?.textContent?.trim();

function press(target: EventTarget, key: string) {
  target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
  flushSync();
}

describe("a deck's keys", () => {
  it("ignores keys pressed outside it, even as the only deck on the page", () => {
    mountDeck();
    const before = said();
    press(document.body, "ArrowRight");
    press(document.body, " ");
    expect(said()).toBe(before);
  });

  it("pages when focus is inside it", () => {
    mountDeck();
    const deck = document.querySelector<HTMLElement>(".deck");
    if (!deck) throw new Error("no deck rendered");
    deck.focus();
    const before = said();
    press(deck, "End");
    expect(said()).not.toBe(before);
  });

  it("keeps focus on Next when it reaches the last slide", () => {
    mountDeck();
    const next = document.querySelector<HTMLButtonElement>('[aria-label="Next slide"]');
    if (!next) throw new Error("no next button rendered");
    next.focus();
    for (let i = 0; i < slides.length; i++) {
      next.click();
      flushSync();
    }
    expect(next.getAttribute("aria-disabled")).toBe("true");
    expect(next.disabled).toBe(false);
  });
});

describe("the overview grid", () => {
  const canvas = { w: 960, h: 540 };

  it("fits a short deck in the view", () => {
    const view = { w: 1200, h: 620 };
    expect(gridBoxes(view, canvas, 12).height).toBe(view.h);
  });

  it("scrolls a long deck on a phone, with thumbnails a finger can press", () => {
    const view = { w: 358, h: 145 };
    const { boxes, height } = gridBoxes(view, canvas, 60);
    expect(boxes[0].scale * canvas.w).toBeGreaterThanOrEqual(96);
    expect(height).toBeGreaterThan(view.h);
    const last = boxes[59];
    expect(last.y + last.scale * canvas.h).toBeLessThan(height);
  });
});
