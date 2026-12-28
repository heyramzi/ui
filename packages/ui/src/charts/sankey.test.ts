import { describe, expect, it } from "vite-plus/test";
import {
  LABEL_LINE,
  linkPath,
  NODE_WIDTH,
  sankeyGraph,
  sankeyPath,
  sankeyPlaces,
  stackLabels,
} from "#src/charts/sankey.js";
import { textMeasure } from "#src/charts/text-width.js";

const flows = [
  { source: "ads", target: "call", value: 60 },
  { source: "referral", target: "call", value: 40 },
  { source: "referral", target: "won", value: 20 },
  { source: "call", target: "won", value: 30 },
  { source: "call", target: "lost", value: 70 },
];
const nodes = [
  { id: "referral", label: "Referrals", color: "red" },
  { id: "unused", label: "Unused" },
];
const graph = sankeyGraph(flows, nodes);
const names = (path: Set<number>) => [...path].map((i) => graph.nodes[i].id).sort();

describe("sankeyGraph", () => {
  it("lists the nodes the links name, and skips one nothing flows through", () => {
    expect(graph.nodes.map((n) => [n.id, n.label, n.value, n.side])).toEqual([
      ["referral", "Referrals", 60, "start"],
      ["ads", "ads", 60, "start"],
      ["call", "call", 100, "middle"],
      ["won", "won", 50, "end"],
      ["lost", "lost", 70, "end"],
    ]);
    expect(graph.total).toBe(120);
  });

  it("takes a node's own colour, and leaves the ends grey", () => {
    const colors = Object.fromEntries(graph.nodes.map((n) => [n.id, n.color]));
    expect(colors.referral).toBe("red");
    expect(colors.won).toBe("var(--chart-label)");
    expect(new Set([colors.referral, colors.ads, colors.call]).size).toBe(3);
  });

  it("gives a link its share of the node it leaves, and drops an empty one", () => {
    expect(graph.links[1].share).toBeCloseTo(2 / 3);
    expect(sankeyGraph([{ source: "a", target: "b", value: 0 }]).nodes).toEqual([]);
  });
});

describe("sankeyPath", () => {
  it("follows a node both ways, and not the other links of the nodes it meets", () => {
    const path = sankeyPath(graph.links, { node: 1 });
    expect(names(path.nodes)).toEqual(["ads", "call", "lost", "won"]);
    expect([...path.links].sort()).toEqual([0, 3, 4]);
  });

  it("follows a link up from its source and down from its target", () => {
    const path = sankeyPath(graph.links, { link: 4 });
    expect(names(path.nodes)).toEqual(["ads", "call", "lost", "referral"]);
    expect([...path.links].sort()).toEqual([0, 1, 4]);
  });
});

describe("sankeyPlaces", () => {
  const measure = textMeasure();
  const format = (v: number) => `$${v}`;

  it.each([1000, 340])("keeps every node and label inside %ipx", (width) => {
    const placed = sankeyPlaces(graph, { width, height: 300 }, format, measure);
    for (const n of placed.nodes) {
      expect(n.x).toBeGreaterThanOrEqual(0);
      expect(n.x + NODE_WIDTH).toBeLessThanOrEqual(width);
      expect(n.y + n.height).toBeLessThanOrEqual(300.001);
      const text = n.text;
      if (!text) throw new Error(`${n.id} lost its label`);
      const wide = Math.max(...text.lines.map((line) => measure(line, 12, 500)));
      const from =
        n.side === "start" ? text.x - wide : n.side === "end" ? text.x : text.x - wide / 2;
      expect(from).toBeGreaterThanOrEqual(-0.001);
      expect(from + wide).toBeLessThanOrEqual(width + 0.001);
    }
  });

  it("draws a link as thick as its share of its node", () => {
    const placed = sankeyPlaces(graph, { width: 800, height: 300 }, format, measure);
    const referral = placed.nodes[0];
    expect(placed.links[1].width / referral.height).toBeCloseTo(2 / 3);
    expect(placed.links[1].x0).toBe(referral.x + NODE_WIDTH);
  });

  it("closes a link's shape at its full thickness on both nodes", () => {
    const link = { i: 0, source: 0, target: 1, value: 1, share: 1 };
    expect(linkPath({ ...link, x0: 0, x1: 100, y0: 20, y1: 60, width: 10 })).toBe(
      "M0,15C50,15 50,55 100,55V65C50,65 50,25 0,25Z",
    );
  });

  it("refuses a loop", () => {
    const loop = sankeyGraph([
      { source: "a", target: "b", value: 1 },
      { source: "b", target: "a", value: 1 },
    ]);
    expect(() => sankeyPlaces(loop, { width: 400, height: 200 }, format, measure)).toThrow(
      "circular link",
    );
  });
});

describe("stackLabels", () => {
  const label = (mid: number, value: number) => ({
    value,
    mid,
    text: { lines: ["Name"], value: "$1" },
  });

  it("keeps names and values when there's room, held inside the plot", () => {
    const placed = stackLabels([label(2, 1), label(60, 1)], 100);
    expect(placed.map((d) => d && [d.y, d.value])).toEqual([
      [LABEL_LINE, "$1"],
      [60, "$1"],
    ]);
  });

  it("drops the values first, then the smallest name", () => {
    expect(stackLabels([label(20, 1), label(40, 1)], 100).map((d) => d?.value)).toEqual([
      null,
      null,
    ]);
    const tight = stackLabels([label(20, 1), label(28, 9), label(60, 1)], 100);
    expect(tight.map((d) => d !== null)).toEqual([false, true, true]);
  });
});
