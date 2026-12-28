import { describe, expect, it } from "vite-plus/test";
import { textMeasure, wrapName } from "#src/charts/text-width.js";
import { squarify, treemapBlocks, treemapLayout, treemapText } from "#src/charts/treemap.js";

const measure = textMeasure();
const format = (v: number) => `$${v}`;

const clients = [
  { label: "Projects", children: [{ label: "Harbor", value: 10 }] },
  {
    label: "Retainers",
    children: [
      { label: "Fern", value: 30 },
      { label: "Northwind", value: 60 },
      { label: "Paused", value: 0 },
    ],
  },
];

describe("treemapBlocks", () => {
  it("puts the largest first and gives each tile its shares", () => {
    const blocks = treemapBlocks(clients, "red");
    expect(blocks.map((b) => b.label)).toEqual(["Retainers", "Projects"]);
    const rows = blocks.flatMap((b) => b.rows);
    expect(rows.map((d) => [d.i, d.label, d.share])).toEqual([
      [0, "Northwind", 0.6],
      [1, "Fern", 0.3],
      [2, "Harbor", 0.1],
    ]);
    expect(rows[1].groupShare).toBeCloseTo(1 / 3);
    expect(rows[1].weight).toBe(0.5);
  });

  it("colours a group by its place in the data, and a list in one colour", () => {
    const [first, second] = treemapBlocks(clients, "red");
    expect(first.rows[0].color).toBe("var(--chart-series-2)");
    expect(second.rows[0].color).toBe("var(--chart-series-1)");
    const [list] = treemapBlocks(
      [
        { label: "A", value: 1 },
        { label: "B", value: 2, color: "blue" },
      ],
      "red",
    );
    expect(list.rows.map((d) => [d.label, d.color, d.groupShare])).toEqual([
      ["B", "blue", null],
      ["A", "red", null],
    ]);
  });

  it("has no block when nothing has a size", () => {
    expect(treemapBlocks([{ label: "A", value: 0 }], "red")).toEqual([]);
  });
});

describe("squarify", () => {
  it("fills the frame, in proportion", () => {
    const weights = [6, 6, 4, 3, 2, 2, 1];
    const boxes = squarify(weights, { x: 0, y: 0, width: 600, height: 400 });
    boxes.forEach((box, i) => expect(box.width * box.height).toBeCloseTo(weights[i] * 10_000));
    expect(Math.max(...boxes.map((b) => b.x + b.width))).toBeCloseTo(600);
    expect(Math.max(...boxes.map((b) => b.y + b.height))).toBeCloseTo(400);
    const aspects = boxes.map((b) => Math.max(b.width / b.height, b.height / b.width));
    expect(Math.max(...aspects)).toBeLessThan(3);
  });

  it("gives empty boxes in an empty frame", () => {
    const boxes = squarify([2, 1], { x: 0, y: 0, width: 0, height: 0 });
    expect(boxes.map((b) => [b.width, b.height])).toEqual([
      [0, 0],
      [0, 0],
    ]);
  });
});

describe("treemapText", () => {
  const text = (width: number, height: number) =>
    treemapText({ width, height }, "Northwind Trading", "$84,000", measure);

  it("drops what the tile has no room for, and never cuts a word", () => {
    expect(text(200, 60)).toEqual({ lines: ["Northwind Trading"], value: "$84,000", size: 13 });
    expect(text(100, 80)).toEqual({ lines: ["Northwind", "Trading"], value: "$84,000", size: 13 });
    expect(text(200, 34)).toEqual({ lines: ["Northwind Trading"], value: null, size: 13 });
    expect(text(30, 200)).toBeNull();
    expect(text(200, 12)).toBeNull();
  });

  it("wraps at the most even space", () => {
    expect(wrapName("Fern and Co")).toEqual(["Fern", "and Co"]);
    expect(wrapName("Northwind")).toBeNull();
  });
});

describe("treemapLayout", () => {
  const blocks = treemapBlocks(clients, "red");

  it("keeps every tile in the plot, under its group's name", () => {
    const { tiles, heads } = treemapLayout(blocks, { width: 600, height: 300 }, format, measure);
    expect(heads.map((h) => [h.label, h.value])).toContainEqual(["Retainers", "$90"]);
    for (const d of tiles) {
      expect(d.x).toBeGreaterThanOrEqual(-0.001);
      expect(d.x + d.width).toBeLessThanOrEqual(600.001);
      expect(d.y + d.height).toBeLessThanOrEqual(300.001);
    }
    const head = heads.find((h) => h.label === "Retainers");
    expect(tiles[0].y).toBeGreaterThan(head?.y ?? Infinity);
  });

  it("leaves a name out when its group is too narrow for it", () => {
    const { heads, tiles } = treemapLayout(blocks, { width: 90, height: 60 }, format, measure);
    expect(heads.map((h) => h.label)).not.toContain("Projects");
    expect(tiles).toHaveLength(3);
  });
});
