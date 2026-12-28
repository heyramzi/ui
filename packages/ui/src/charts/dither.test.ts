import { describe, expect, it } from "vite-plus/test";
import {
  arcProgress,
  areaDitherPath,
  bayerMatrix,
  DITHER_CELL,
  ditherFieldPath,
  flattenLine,
  rampDensity,
} from "#src/charts/dither.js";

/** Inked cells per row, read back from the path's `M x y h w V y2 h -w z` boxes. */
function cellsPerRow(path: string): Map<number, number> {
  const rows = new Map<number, number>();
  for (const [, y, y2] of path.matchAll(/M\S+ (\d+)h\d+V(\d+)h/g)) {
    for (let row = Number(y) / DITHER_CELL; row < Number(y2) / DITHER_CELL; row++)
      rows.set(row, (rows.get(row) ?? 0) + 1);
  }
  return rows;
}

/** Inked cells in each quarter of an 80-row field, top to bottom. */
const quarters = (path: string) =>
  [0, 20, 40, 60].map((from) =>
    [...cellsPerRow(path)].reduce(
      (sum, [row, n]) => sum + (row >= from && row < from + 20 ? n : 0),
      0,
    ),
  );

describe("bayerMatrix", () => {
  it("matches the published 4x4 matrix", () => {
    expect(bayerMatrix(4).map((row) => row.map((v) => v * 16 - 0.5))).toEqual([
      [0, 8, 2, 10],
      [12, 4, 14, 6],
      [3, 11, 1, 9],
      [15, 7, 13, 5],
    ]);
  });

  it("holds every threshold once, so a quarter density inks a quarter of the cells", () => {
    const values = bayerMatrix(8).flat();
    expect(new Set(values).size).toBe(64);
    expect(values.filter((v) => v < 0.25)).toHaveLength(16);
  });
});

describe("ditherFieldPath", () => {
  const field = { width: 24, height: 240 };

  it("inks nothing at 0 and everything at 1", () => {
    expect(ditherFieldPath({ ...field, density: () => 0 })).toBe("");
    expect(quarters(ditherFieldPath({ ...field, density: () => 1 }))).toEqual([160, 160, 160, 160]);
  });

  it("fades a bar from solid at its value to empty at zero", () => {
    const path = ditherFieldPath({ ...field, density: (_, cy) => rampDensity(cy / 240, 1, 0) });
    const inked = quarters(path);
    expect(inked).toEqual(inked.toSorted((a, b) => b - a));
    expect(inked[0]).toBeGreaterThan(inked[3] * 4);
    expect(cellsPerRow(path).get(0)).toBe(8);
    expect(cellsPerRow(path).has(79)).toBe(false);
  });

  it("draws nothing for a bar with no height", () => {
    expect(ditherFieldPath({ width: 24, height: 0, density: () => 1 })).toBe("");
  });
});

describe("areaDitherPath", () => {
  const flat = (from: number, to: number) => [
    { x: from, y: 0 },
    { x: to, y: 0 },
  ];

  it("thins toward the baseline", () => {
    const path = areaDitherPath([flat(0, 240)], 240);
    const inked = quarters(path);
    expect(inked).toEqual(inked.toSorted((a, b) => b - a));
    expect(inked[0]).toBeGreaterThan(inked[3] * 4);
    expect(cellsPerRow(path).has(79)).toBe(false);
  });

  it("leaves the gap between two runs empty", () => {
    const path = areaDitherPath([flat(0, 60), flat(180, 240)], 240);
    const xs = [...path.matchAll(/M(\d+) /g)].map((m) => Number(m[1]));
    expect(xs.some((x) => x >= 60 && x < 180)).toBe(false);
    expect(Math.max(...xs)).toBe(237);
  });

  it("stays between the line and the line it's stacked on", () => {
    const floor = [flat(0, 240).map((p) => ({ ...p, y: 120 }))];
    const rows = [...cellsPerRow(areaDitherPath([flat(0, 240)], floor)).keys()];
    expect(Math.min(...rows)).toBe(0);
    expect(Math.max(...rows)).toBeLessThan(40);
  });

  it("is dense along a line under zero and thins up to it", () => {
    const inked = quarters(areaDitherPath([flat(0, 240).map((p) => ({ ...p, y: 240 }))], 0));
    expect(inked).toEqual(inked.toSorted((a, b) => a - b));
    expect(inked[3]).toBeGreaterThan(inked[0] * 4);
  });

  it("draws nothing without a line", () => {
    expect(areaDitherPath([], 240)).toBe("");
  });
});

describe("flattenLine", () => {
  it("starts a run at each M and follows a curve to its end", () => {
    const runs = flattenLine("M0,10L20,10C30,10,40,-5e-1,50,0M80,4L90,4");
    expect(runs).toHaveLength(2);
    expect(runs[0][1]).toEqual({ x: 20, y: 10 });
    expect(runs[0][runs[0].length - 1]).toEqual({ x: 50, y: 0 });
    expect(runs[1]).toEqual([
      { x: 80, y: 4 },
      { x: 90, y: 4 },
    ]);
  });
});

describe("arcProgress", () => {
  it("runs 0 to 1 along the arc and holds each end under its round cap", () => {
    expect(arcProgress(Math.PI / 2, Math.PI)).toBe(0.5);
    expect(arcProgress(Math.PI + 0.1, Math.PI)).toBe(1);
    expect(arcProgress(-0.1, Math.PI)).toBe(0);
  });
});
