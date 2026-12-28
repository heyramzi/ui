import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { onInView } from "#src/effects/reveal/observe.js";

type Callback = (entries: { isIntersecting: boolean; intersectionRatio: number }[]) => void;

let callbacks: Callback[] = [];
let thresholds: number[] = [];

class FakeObserver {
  constructor(callback: Callback, options: { threshold: number[] }) {
    callbacks.push(callback);
    thresholds = options.threshold;
  }
  observe() {}
  disconnect() {}
}

function fire(intersectionRatio: number) {
  for (const callback of callbacks)
    callback([{ isIntersecting: intersectionRatio > 0, intersectionRatio }]);
}

describe("onInView", () => {
  beforeEach(() => {
    callbacks = [];
    vi.stubGlobal("IntersectionObserver", FakeObserver);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("waits until enough of the node shows", () => {
    const onEnter = vi.fn();
    onInView(document.createElement("div"), { amount: 0.4, onEnter });
    fire(0);
    fire(0.2);
    expect(onEnter).not.toHaveBeenCalled();
    fire(0.4);
    expect(onEnter).toHaveBeenCalledTimes(1);
  });

  it("asks a node taller than the window for no more than the window can show", () => {
    const tall = document.createElement("div");
    tall.getBoundingClientRect = () => ({ height: window.innerHeight * 4 }) as DOMRect;
    onInView(tall, { amount: 0.4 });
    expect(thresholds[1]).toBeCloseTo(0.1);
  });

  it("reads the callbacks from the latest update", () => {
    const first = vi.fn();
    const second = vi.fn();
    const action = onInView(document.createElement("div"), { onEnter: first });
    action?.update?.({ onEnter: second });
    fire(1);
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });
});
