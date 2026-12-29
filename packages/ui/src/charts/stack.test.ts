import { stack, stackOffsetDiverging } from "d3-shape";
import { describe, expect, it } from "vite-plus/test";
import { lonePoints, stackSeries } from "#src/charts/stack.js";

const keys = ["a", "b", "c"];
const edges = (data: Record<string, unknown>[]) =>
  stackSeries(data, keys).rows.map((row) => keys.map((k) => row[k] && [row[k].from, row[k].to]));

describe("stackSeries", () => {
  it("sits each series on the one before it", () => {
    const { low, high } = stackSeries([{ a: 10, b: 5, c: 2 }], keys);
    expect(edges([{ a: 10, b: 5, c: 2 }])).toEqual([
      [
        [0, 10],
        [10, 15],
        [15, 17],
      ],
    ]);
    expect([low, high]).toEqual([0, 17]);
  });

  it("piles negatives down from zero, on the same edges as d3's diverging offset", () => {
    const data = [
      { a: 10, b: -4, c: 3 },
      { a: -2, b: -6, c: 8 },
      { a: 5, b: 7, c: -9 },
    ];
    const d3 = stack<(typeof data)[number]>().keys(keys).offset(stackOffsetDiverging)(data);
    const sorted = (pair: number[] | null) => pair?.toSorted((x, y) => x - y);
    expect(edges(data).map((row) => row.map(sorted))).toEqual(
      data.map((_, i) => d3.map((series) => sorted([...series[i]]))),
    );
    // The line runs on the edge away from zero, below it for a loss.
    expect(edges(data)[1]).toEqual([
      [0, -2],
      [-2, -8],
      [0, 8],
    ]);
    expect(stackSeries(data, keys)).toMatchObject({ low: -9, high: 13 });
  });

  it("leaves a gap for a missing value and closes the stack over it", () => {
    expect(edges([{ a: 10, b: null, c: 2 }])).toEqual([[[0, 10], null, [10, 12]]]);
  });

  it("keeps a zero on its series' side of the stack", () => {
    const data = [
      { a: 10, b: 0, c: -5 },
      { a: 10, b: 4, c: 0 },
    ];
    expect(edges(data)).toEqual([
      [
        [0, 10],
        [10, 10],
        [0, -5],
      ],
      [
        [0, 10],
        [10, 14],
        [0, 0],
      ],
    ]);
  });
});

describe("lonePoints", () => {
  const rows = (...values: (number | null)[]) => values.map((v) => ({ v }));

  it("finds the values no line can reach", () => {
    expect(lonePoints(rows(4), "v")).toEqual([{ v: 4 }]);
    expect(lonePoints(rows(1, null, 0, null, 3, 4), "v")).toEqual([{ v: 1 }, { v: 0 }]);
  });

  it("leaves a joined line and an empty one alone", () => {
    expect(lonePoints(rows(1, 2, 3), "v")).toEqual([]);
    expect(lonePoints(rows(null, null), "v")).toEqual([]);
  });
});
