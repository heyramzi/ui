import { describe, expect, it } from "vite-plus/test";
import { radialBarPath, radialMax, radialRadius } from "#src/charts/radial-bar.js";

describe("radialMax", () => {
  it("rounds up over the data, or takes max", () => {
    expect(radialMax([71, 12])).toBe(80);
    expect(radialMax([71, 12], 100)).toBe(100);
    expect(radialMax([0])).toBe(1);
    expect(radialMax([])).toBe(1);
  });
});

describe("radialRadius", () => {
  it("runs from the inner circle to the end of the track", () => {
    expect(radialRadius(0, 100, 40, 100)).toBe(40);
    expect(radialRadius(100, 100, 40, 100)).toBe(100);
    expect(radialRadius(400, 100, 40, 100)).toBe(100);
    expect(radialRadius(-3, 100, 40, 100)).toBe(40);
  });

  it("gives half the value half the area", () => {
    const area = (r: number) => r * r - 40 * 40;
    expect(area(radialRadius(50, 100, 40, 100)) / area(100)).toBeCloseTo(0.5);
  });

  it("shows a value too small to see", () => {
    expect(radialRadius(0.001, 100, 40, 100)).toBe(42);
  });
});

it("draws a bar for any count without a broken number", () => {
  for (const count of [1, 2, 3, 12, 24]) {
    for (let i = 0; i < count; i++) {
      const path = radialBarPath(i, count, 40, 100);
      expect(path).toMatch(/^M/);
      expect(path).not.toMatch(/NaN|Infinity/);
    }
  }
});
