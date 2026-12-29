import { describe, expect, it } from "vite-plus/test";
import { labelAtEnd, softTop, valueAxis } from "#src/charts/value-axis.js";

describe("valueAxis", () => {
  it("leaves positive data on zero, for the scale to round", () => {
    expect(valueAxis(0, 4200)).toEqual({ domain: [0, 4200], nice: true, ticks: 4 });
    expect(valueAxis(120, 4200).domain[0]).toBe(0);
  });

  it("labels only the zero when every value is zero", () => {
    expect(valueAxis(0, 0)).toEqual({ domain: [0, 1], nice: false, ticks: [0] });
  });

  it.each([
    [-500, 48_000],
    [-3200, 6100],
    [-0.4, 0.1],
    [-90, 0],
    [-90, -20],
  ])("holds %d to %d, with zero and a tick under it", (low, high) => {
    const { domain, ticks } = valueAxis(low, high);
    expect(domain[0]).toBeLessThanOrEqual(low);
    expect(domain[1]).toBeGreaterThanOrEqual(Math.max(0, high));
    const marks = ticks as number[];
    expect(marks[0]).toBeLessThan(0);
    expect(marks).toContain(0);
    expect(marks[0]).toBeGreaterThanOrEqual(domain[0]);
  });
});

describe("labelAtEnd", () => {
  it("moves a label off data that starts right above the line", () => {
    expect(labelAtEnd(30, [34], [21])).toBe(true);
    expect(labelAtEnd(42, [31], [52])).toBe(false);
    expect(labelAtEnd(30, [10], [20])).toBe(false);
  });
});

describe("softTop", () => {
  const usual = Array.from({ length: 29 }, (_, i) => 50 + (i % 10));

  it("stops over the usual values when one is far above them", () => {
    expect(softTop([...usual, 176])).toBeCloseTo(59 * 1.3);
  });

  it("keeps the real top with no outlier, or too few values to know", () => {
    expect(softTop(usual)).toBe(59);
    expect(softTop([5, 6, 90])).toBe(90);
    expect(softTop([-4, -9])).toBe(0);
  });
});
