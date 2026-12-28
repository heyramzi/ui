import { describe, expect, it } from "vite-plus/test";
import { bubbleRadius, pointAxis, scatterRows, scatterStep } from "#src/charts/scatter.js";

const data = [
  { x: 5, y: 1, size: 100, who: "B" },
  { x: 2, y: 9, size: 25, who: "A" },
  { x: 8, y: 4, size: 0, who: "C" },
  { x: null, y: 4, size: 9, who: "gone" },
];
const name = (n: number) => `Point ${n}`;

describe("scatterRows", () => {
  it("orders the points by x and drops one with no place", () => {
    const rows = scatterRows(data, { x: "x", y: "y", name: "who" }, name);
    expect(rows.map((d) => [d.i, d.name])).toEqual([
      [0, "A"],
      [1, "B"],
      [2, "C"],
    ]);
  });

  it("numbers unnamed points by their row in the data", () => {
    const rows = scatterRows(data, { x: "x", y: "y" }, name);
    expect(rows.map((d) => d.name)).toEqual(["Point 2", "Point 1", "Point 3"]);
  });

  it("makes a bubble's area follow its size", () => {
    expect(bubbleRadius(100, 100, 20)).toBe(20);
    expect(bubbleRadius(25, 100, 20)).toBe(10);
    expect(bubbleRadius(0, 100, 20)).toBeGreaterThan(0);
    expect(bubbleRadius(null, 0, 20)).toBeGreaterThan(0);
  });
});

describe("pointAxis", () => {
  it.each([
    [[15, 134], 600, 26],
    [[1000, 1040], 300, 5],
    [[-18, 31], 280, 26],
    [[-40, -2], 280, 10],
    [[7, 7], 280, 5],
  ])("holds a bubble at both ends of %j", (values, length, radius) => {
    const { domain, ticks } = pointAxis(values, length, radius, 4);
    const px = (v: number) => ((v - domain[0]) / (domain[1] - domain[0])) * length;
    expect(px(Math.min(...values))).toBeGreaterThanOrEqual(radius);
    expect(px(Math.max(...values))).toBeLessThanOrEqual(length - radius);
    expect(ticks.length).toBeGreaterThan(1);
  });

  it("has no tick under zero for data that never goes there", () => {
    expect(pointAxis([1, 90], 300, 26, 4).ticks[0]).toBe(0);
    expect(pointAxis([-18, 31], 300, 5, 4).ticks[0]).toBeLessThan(0);
  });

  it("doesn't stretch to a far zero", () => {
    expect(pointAxis([1000, 1040], 300, 5, 4).domain[0]).toBeGreaterThan(900);
  });
});

describe("scatterStep", () => {
  const rows = scatterRows(data, { x: "x", y: "y", name: "who" }, name);
  const walk = (key: string) => {
    const seen: string[] = [];
    let at = -1;
    for (let n = 0; n < 4; n++) {
      at = scatterStep(rows, key, at) ?? -1;
      seen.push(rows[at].name);
    }
    return seen.join("");
  };

  it("walks through every point each way, and holds at the end", () => {
    expect(walk("ArrowRight")).toBe("ABCC");
    expect(walk("ArrowLeft")).toBe("CBAA");
    expect(walk("ArrowUp")).toBe("BCAA");
    expect(walk("ArrowDown")).toBe("ACBB");
  });

  it("leaves the other keys and an empty plot alone", () => {
    expect(scatterStep(rows, "Home", 1)).toBeUndefined();
    expect(scatterStep([], "ArrowRight", -1)).toBeUndefined();
  });
});
