import { describe, expect, it } from "vite-plus/test";
import { waterfallDomain, waterfallJoins, waterfallRows } from "#src/charts/waterfall.js";

const levels = (rows: ReturnType<typeof waterfallRows>) => rows.map((d) => [d.start, d.end]);

describe("waterfallRows", () => {
  it("floats each change on the running total and stands totals on zero", () => {
    const rows = waterfallRows([
      { label: "Opening", value: 100, total: true },
      { label: "Sales", value: 40 },
      { label: "Rent", value: -25 },
      { label: "Closing", total: true },
    ]);
    expect(levels(rows)).toEqual([
      [0, 100],
      [100, 140],
      [140, 115],
      [0, 115],
    ]);
    expect(rows.map((d) => d.kind)).toEqual(["total", "up", "down", "total"]);
    expect(rows.map((d) => d.change)).toEqual([null, 40, -25, null]);
  });

  it("carries the total below zero and back", () => {
    const rows = waterfallRows([
      { label: "Opening", value: 10, total: true },
      { label: "Tax", value: -30 },
      { label: "Low point", total: true },
      { label: "Invoice", value: 50 },
    ]);
    expect(levels(rows)).toEqual([
      [0, 10],
      [10, -20],
      [0, -20],
      [-20, 30],
    ]);
    expect(waterfallDomain(rows)).toEqual([-20, 30]);
  });

  it("lands on zero without float drift", () => {
    const rows = waterfallRows([
      { label: "a", value: 0.3 },
      { label: "b", value: -0.1 },
      { label: "c", value: -0.2 },
    ]);
    expect(Object.is(rows[2].end, 0)).toBe(true);
  });
});

describe("waterfallDomain", () => {
  it("keeps zero in view, and a height when there is nothing to show", () => {
    expect(waterfallDomain(waterfallRows([{ label: "a", value: -5 }]))).toEqual([-5, 0]);
    expect(waterfallDomain([])).toEqual([0, 1]);
  });
});

describe("waterfallJoins", () => {
  it("breaks the line where a total resets the level", () => {
    const rows = waterfallRows([
      { label: "a", value: 5 },
      { label: "Recount", value: 8, total: true },
      { label: "b", value: 1 },
    ]);
    expect(rows.map((_, i) => waterfallJoins(rows, i))).toEqual([false, true, false]);
  });
});
