import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { createRawSnippet, flushSync, mount, unmount } from "svelte";
import Marquee from "#src/effects/marquee/Marquee.svelte";

let app: ReturnType<typeof mount> | null = null;

afterEach(() => {
  if (app) unmount(app);
  app = null;
  document.body.innerHTML = "";
});

describe("Marquee copies", () => {
  it("keeps only the first copy's links in the Tab order and the accessibility tree", () => {
    const children = createRawSnippet(() => ({ render: () => '<a href="#one">One</a>' }));
    app = mount(Marquee, { target: document.body, props: { children, repeat: 3 } });
    flushSync();
    const tracks = [...document.querySelectorAll<HTMLElement>(".marquee__track")];
    expect(tracks).toHaveLength(3);
    // jsdom has no inert, so the property Svelte sets never reflects to the attribute here.
    expect(tracks.map((t) => Boolean(t.inert))).toEqual([false, true, true]);
    expect(tracks.map((t) => t.getAttribute("aria-hidden"))).toEqual([null, "true", "true"]);
  });

  it("holds still after a tap, and leaves a tap on a link alone", () => {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe() {}
        disconnect() {}
      },
    );
    const children = createRawSnippet(() => ({ render: () => '<a href="#one">One</a>' }));
    app = mount(Marquee, { target: document.body, props: { children } });
    flushSync();
    const strip = document.querySelector<HTMLElement>(".marquee");
    const link = document.querySelector(".marquee a");
    const tap = (on: Element | null) => {
      const event = new Event("pointerup", { bubbles: true });
      Object.assign(event, { pointerType: "touch" });
      on?.dispatchEvent(event);
      flushSync();
      return strip?.hasAttribute("data-paused");
    };
    expect(tap(link)).toBe(false);
    expect(tap(strip)).toBe(true);
    expect(tap(strip)).toBe(false);
    vi.unstubAllGlobals();
  });
});
