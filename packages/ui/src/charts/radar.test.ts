import { describe, expect, it } from "vite-plus/test";
import { closedPath, radarPoint, radarRings } from "#src/charts/radar.js";

describe("radarRings", () => {
  it("rounds the outer ring up over the data", () => {
    expect(radarRings([17, 4])).toEqual([5, 10, 15, 20]);
    expect(radarRings([0.3, 0.1])).toEqual([0.1, 0.2, 0.3]);
  });

  it("ends on max when there is one, even past the data", () => {
    expect(radarRings([12, 3], 10)).toEqual([2, 4, 6, 8, 10]);
  });

  it("still has a ring with nothing to show", () => {
    expect(radarRings([]).length).toBeGreaterThan(0);
    expect(radarRings([0, 0]).at(-1)).toBeGreaterThan(0);
    expect(radarRings([-4]).at(-1)).toBeGreaterThan(0);
  });
});

describe("radarPoint", () => {
  it("starts at the top and goes clockwise", () => {
    expect(radarPoint(10, 0, 4, 10, 100)).toEqual({ x: 0, y: -100 });
    const right = radarPoint(5, 1, 4, 10, 100);
    expect(right.x).toBeCloseTo(50);
    expect(right.y).toBeCloseTo(0);
  });

  it("holds a value under zero at the centre and one past max at the edge", () => {
    expect(Math.abs(radarPoint(-5, 0, 4, 10, 100).y)).toBe(0);
    expect(radarPoint(50, 0, 4, 10, 100).y).toBe(-100);
  });
});

it("closes a shape over a missing point", () => {
  expect(closedPath([{ x: 0, y: 1 }, null, { x: 2, y: 3 }])).toBe("M0,1L2,3Z");
  expect(closedPath([null])).toBe("");
});
