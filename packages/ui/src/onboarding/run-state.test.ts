import { describe, expect, it, vi } from "vite-plus/test";
import {
  hrefFor,
  legAround,
  nearest,
  newRun,
  plainPath,
  runKeeper,
  settle,
  stopOnRoute,
  stopsOf,
  tourToResume,
  type Run,
} from "#src/onboarding/run-state.js";
import type { Step, Tour } from "#src/onboarding/types.js";

const step = (target: string, over: Partial<Step> = {}): Step => ({
  target,
  title: target,
  body: target,
  ...over,
});
const tour: Tour = {
  id: "t",
  route: "/a",
  kind: "steps",
  steps: [
    step("#a0"),
    step("#a1"),
    step("#b2", { route: "/b" }),
    step("#b3", { route: "/b" }),
    step("#a4"),
  ],
};
const stops = stopsOf(tour);
const run = (over: Partial<Run> = {}): Run => ({ ...newRun(tour, false), ...over });
const all = () => true;

describe("stopsOf", () => {
  it("puts a step with no route on the tour's own", () => {
    expect(stops.map((stop) => stop.route)).toEqual(["/a", "/a", "/b", "/b", "/a"]);
  });
});

describe("legAround", () => {
  it("covers one visit to a page, not every visit", () => {
    expect(legAround(stops, 1)).toEqual([0, 2]);
    expect(legAround(stops, 2)).toEqual([2, 4]);
    expect(legAround(stops, 4)).toEqual([4, 5]);
  });
});

describe("stopOnRoute", () => {
  it("stays on the step when the page is its own, so a reload changes nothing", () => {
    expect(stopOnRoute(stops, 3, "/b")?.index).toBe(3);
  });

  it("follows someone who walks to the next page, or back to the one before", () => {
    expect(stopOnRoute(stops, 0, "/b")?.index).toBe(2);
    expect(stopOnRoute(stops, 2, "/a")?.index).toBe(1);
    expect(stopOnRoute(stops, 3, "/a")?.index).toBe(4);
  });

  it("prefers the later step on a tie", () => {
    expect(nearest([stops[1], stops[3]], 2)?.index).toBe(3);
  });

  it("finds nothing on a page outside the tour", () => {
    expect(stopOnRoute(stops, 1, "/c")).toBeUndefined();
  });
});

describe("settle", () => {
  it("leaves out the steps whose target isn't on the page", () => {
    expect(settle(stops, stops[0], [], (s) => s !== "#a1")).toEqual({
      start: stops[0],
      skipped: [1],
    });
    expect(settle(stops, stops[0], [], (s) => s !== "#a0")?.start.index).toBe(1);
  });

  it("starts nothing when the page has no target", () => {
    expect(settle(stops, stops[2], [], (s) => s.startsWith("#a"))).toBeNull();
  });

  it("judges this page again and keeps what other pages skipped", () => {
    expect(settle(stops, stops[2], [1, 3], all)?.skipped).toEqual([1]);
  });

  it("keeps a missing step that a click opens, and falls back to the click after a reload", () => {
    const menu = stopsOf({
      ...tour,
      steps: [step("#button", { advanceOn: "click" }), step("#menu")],
    });
    const closed = (s: string) => s === "#button";
    expect(settle(menu, menu[0], [], closed)).toEqual({ start: menu[0], skipped: [] });
    expect(settle(menu, menu[1], [], closed)?.start.index).toBe(0);
  });
});

describe("hrefFor", () => {
  it("drops route groups, and has no answer for params", () => {
    expect(plainPath("/(app)/projects")).toBe("/projects");
    expect(plainPath("/(app)")).toBe("/");
    expect(plainPath("/(app)/projects/[id]")).toBeNull();
  });

  it("goes back to the URL the person had, then the step's own href", () => {
    const stop = { step: step("#x", { href: "/p/demo" }), index: 1, route: "/p/[id]" };
    expect(hrefFor(stop, { "/p/[id]": "/p/42?tab=files" })).toBe("/p/42?tab=files");
    expect(hrefFor(stop, {})).toBe("/p/demo");
  });
});

describe("tourToResume", () => {
  it("resumes on any page of the tour, and nowhere else", () => {
    expect(tourToResume([tour], run({ at: 1 }), "/b", {})).toBe(tour);
    expect(tourToResume([tour], run({ at: 1 }), "/c", {})).toBeUndefined();
  });

  it("drops a run whose tour is gone, changed or already seen", () => {
    expect(tourToResume([], run(), "/a", {})).toBeUndefined();
    expect(tourToResume([{ ...tour, version: 2 }], run(), "/a", {})).toBeUndefined();
    expect(tourToResume([tour], run(), "/a", { t: 1 })).toBeUndefined();
    expect(tourToResume([tour], run({ replay: true }), "/a", { t: 1 })).toBe(tour);
  });
});

describe("runKeeper", () => {
  function fake(initial: string | null = null) {
    let value = initial;
    const storage = {
      getItem: () => value,
      setItem: (_: string, next: string) => void (value = next),
      removeItem: () => void (value = null),
    } as Partial<Storage> as Storage;
    return () => storage;
  }

  it("hands the run to the next page load until it's cleared", () => {
    const storage = fake();
    runKeeper(storage).save(run({ at: 3 }));
    expect(runKeeper(storage).read()).toEqual(run({ at: 3 }));
    runKeeper(storage).clear();
    expect(runKeeper(storage).read()).toBeNull();
  });

  it("reads nothing from a broken or foreign value", () => {
    for (const bad of ["{", "[]", '"x"', '{"tour":"t"}']) {
      expect(runKeeper(fake(bad)).read()).toBeNull();
    }
  });

  it("keeps the run in memory when storage throws or doesn't exist", () => {
    const blocked = vi.fn((): Storage => {
      throw new Error("SecurityError");
    });
    const keeper = runKeeper(blocked);
    expect(keeper.read()).toBeNull();
    keeper.save(run({ at: 2 }));
    expect(keeper.read()?.at).toBe(2);
    keeper.clear();
    expect(keeper.read()).toBeNull();
    expect(blocked).toHaveBeenCalled();
  });
});
