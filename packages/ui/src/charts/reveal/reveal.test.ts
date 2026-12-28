import { expoInOut } from "svelte/easing";
import { describe, expect, it } from "vite-plus/test";
import { roomAround } from "#src/charts/reveal/room.js";
import {
  cssRevealTime,
  expoInOutTime,
  openProgress,
  seededRandom,
  turnProgress,
} from "#src/charts/reveal/sweep.js";

/** Chrome's `cubic-bezier(0.85, 0, 0.15, 1)`, `--chart-ease-reveal`, solved by halving. */
function revealBezier(time: number): number {
  const at = (s: number, a: number, b: number) =>
    3 * (1 - s) ** 2 * s * a + 3 * (1 - s) * s ** 2 * b + s ** 3;
  let [low, high] = [0, 1];
  for (let i = 0; i < 40; i++) {
    const middle = (low + high) / 2;
    if (at(middle, 0.85, 0.15) < time) low = middle;
    else high = middle;
  }
  return at(low, 0, 1);
}

describe("expoInOutTime", () => {
  it("undoes the easing the area, line and donut charts enter with", () => {
    for (const time of [0.1, 0.3, 0.5, 0.65, 0.9]) {
      expect(expoInOutTime(expoInOut(time))).toBeCloseTo(time, 6);
    }
    expect(expoInOutTime(0)).toBe(0);
    expect(expoInOutTime(1)).toBe(1);
    expect(expoInOutTime(0.00001)).toBe(0);
  });
});

describe("cssRevealTime", () => {
  it("undoes the CSS curve the ring and the funnel enter with", () => {
    for (const time of [0, 0.1, 0.3, 0.5, 0.65, 0.9, 1]) {
      expect(cssRevealTime(revealBezier(time))).toBeCloseTo(time, 5);
    }
  });
});

describe("turnProgress", () => {
  const quarter = Math.PI / 2;

  it("runs from 0 to 1 along the arc", () => {
    expect(turnProgress(10, 0, 0, quarter)).toBeCloseTo(0);
    expect(turnProgress(10, 10, 0, quarter)).toBeCloseTo(0.5);
    expect(turnProgress(0, 10, 0, quarter)).toBeCloseTo(1);
  });

  it("measures from where the arc starts", () => {
    expect(turnProgress(10, -10, -quarter, quarter)).toBeCloseTo(0.5);
  });

  it("gives a round cap the end it sits on", () => {
    expect(turnProgress(10, -1, 0, quarter)).toBe(0);
    expect(turnProgress(-1, 10, 0, quarter)).toBe(1);
  });
});

describe("openProgress", () => {
  it("is 0 at the middle and 1 at either edge", () => {
    expect(openProgress(50, 50, 20)).toBe(0);
    expect(openProgress(40, 50, 20)).toBe(0.5);
    expect(openProgress(70, 50, 20)).toBe(1);
    expect(openProgress(90, 50, 20)).toBe(1);
  });

  it("takes a shape with no size", () => {
    expect(openProgress(50, 50, 0)).toBe(0);
  });
});

describe("seededRandom", () => {
  it("repeats itself, between 0 and 1", () => {
    const [a, b] = [seededRandom(7), seededRandom(7)];
    const run = Array.from({ length: 200 }, a);
    expect(Array.from({ length: 200 }, b)).toEqual(run);
    expect(run.every((n) => n >= 0 && n < 1)).toBe(true);
    expect(new Set(run).size).toBeGreaterThan(190);
  });
});

describe("roomAround", () => {
  const chart = { left: 100, top: 100, right: 300, bottom: 200 };

  it("takes the whole bleed where there is room", () => {
    const clip = { left: 0, top: 0, right: 800, bottom: 600 };
    expect(roomAround(chart, clip, 48)).toEqual({ left: 48, top: 48, right: 48, bottom: 48 });
  });

  it("stops at the scroller's edge, and never goes inside the chart", () => {
    const clip = { left: 90, top: 120, right: 310.6, bottom: 200 };
    expect(roomAround(chart, clip, 48)).toEqual({ left: 10, top: 0, right: 10, bottom: 0 });
  });
});
