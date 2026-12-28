import { sankeyJustify, sankeyLayout } from "layerchart/utils/graph/sankeyLayout";
import { wrapName, type MeasureText } from "#src/charts/text-width.js";

/** `value` flowing from one node to another, by their ids. */
export type SankeyLink = { source: string; target: string; value: number };
/** What a node is called and drawn in. Its links take its colour. */
export type SankeyNode = { id: string; label?: string; color?: string };

/** Which edge of the plot a node sits on: nothing flows into `start`, and nothing out of `end`. */
export type SankeySide = "start" | "middle" | "end";

export type FlowNode = {
  i: number;
  id: string;
  label: string;
  color: string;
  /** The larger of what flows in and what flows out. */
  value: number;
  side: SankeySide;
};
/** `source` and `target` are places in the node list. `share` is of the source, 0 to 1. */
export type FlowLink = { i: number; source: number; target: number; value: number; share: number };
export type SankeyGraph = { nodes: FlowNode[]; links: FlowLink[]; total: number };

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

/**
 * The nodes the links name, in the order of `nodes` and then of the links. A node with something
 * flowing out takes the next series colour, and one where it ends is grey.
 */
export function sankeyGraph(data: SankeyLink[], info: SankeyNode[] = []): SankeyGraph {
  const flows = data.filter((d) => d.value > 0);
  const named = new Set(flows.flatMap((d) => [d.source, d.target]));
  const ids = [...new Set([...info.map((n) => n.id), ...named])].filter((id) => named.has(id));
  let tints = 0;
  const nodes = ids.map((id, i): FlowNode => {
    const own = info.find((n) => n.id === id);
    const inflow = sum(flows.filter((d) => d.target === id).map((d) => d.value));
    const outflow = sum(flows.filter((d) => d.source === id).map((d) => d.value));
    const tint = outflow > 0 ? `var(--chart-series-${(tints++ % 6) + 1})` : "var(--chart-label)";
    return {
      i,
      id,
      label: own?.label ?? id,
      color: own?.color ?? tint,
      value: Math.max(inflow, outflow),
      side: inflow === 0 ? "start" : outflow === 0 ? "end" : "middle",
    };
  });
  const links = flows.map((d, i) => {
    const source = ids.indexOf(d.source);
    const out = sum(flows.filter((l) => l.source === d.source).map((l) => l.value));
    return { i, source, target: ids.indexOf(d.target), value: d.value, share: d.value / out };
  });
  return {
    nodes,
    links,
    total: sum(nodes.filter((n) => n.side === "start").map((n) => n.value)),
  };
}

/** Everything upstream and downstream of a node, or of a link's two ends. */
export function sankeyPath(
  links: Pick<FlowLink, "source" | "target">[],
  from: { node: number } | { link: number },
): { nodes: Set<number>; links: Set<number> } {
  const path = { nodes: new Set<number>(), links: new Set<number>() };
  const walk = (start: number, near: "source" | "target", far: "source" | "target") => {
    const seen = new Set([start]);
    // A Set grows while it's walked, so this reaches every node the last one led to.
    for (const node of seen) {
      path.nodes.add(node);
      links.forEach((link, i) => {
        if (link[near] !== node) return;
        path.links.add(i);
        seen.add(link[far]);
      });
    }
  };
  if ("link" in from) path.links.add(from.link);
  const [first, last] =
    "link" in from ? [links[from.link].source, links[from.link].target] : [from.node, from.node];
  walk(first, "target", "source");
  walk(last, "source", "target");
  return path;
}

export const NODE_WIDTH = 10;
export const LABEL_SIZE = 12;
export const LABEL_LINE = 15;
/** Between a node and its label. */
export const LABEL_GAP = 8;
/** The room a label over a node takes. */
const OVER = 20;

export type SankeyText = { lines: string[]; value: string | null };
export type PlacedNode = FlowNode & {
  x: number;
  y: number;
  height: number;
  /** Its label's lines, and the middle of them. Null when a bigger neighbour took the room. */
  text: (SankeyText & { x: number; y: number }) | null;
};
export type PlacedLink = FlowLink & {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  width: number;
};

const linesOf = (text: SankeyText) => text.lines.length + (text.value === null ? 0 : 1);

/**
 * The labels of one side's column, each centred on its node and kept in the plot. When they don't
 * all fit, the values go first, then the names of the smallest nodes.
 */
export function stackLabels(
  column: { value: number; mid: number; text: SankeyText }[],
  height: number,
): ((SankeyText & { y: number }) | null)[] {
  const place = (text: SankeyText, mid: number) => {
    const half = (linesOf(text) * LABEL_LINE) / 2;
    return { ...text, y: Math.max(half, Math.min(height - half, mid)), half };
  };
  const clash = (a: { y: number; half: number }, b: { y: number; half: number }) =>
    Math.abs(a.y - b.y) < a.half + b.half - 0.5;
  const full = column.map((d) => place(d.text, d.mid));
  if (!full.some((a, i) => full.some((b, j) => i < j && clash(a, b)))) return full;
  const kept: (ReturnType<typeof place> | null)[] = column.map(() => null);
  const largest = column.map((_, i) => i).sort((a, b) => column[b].value - column[a].value);
  for (const i of largest) {
    const name = place({ ...column[i].text, value: null }, column[i].mid);
    if (!kept.some((other) => other && clash(name, other))) kept[i] = name;
  }
  return kept;
}

/**
 * Places the graph in a box. The first and last columns are named outside, in as much room as their
 * widest name needs, and a node in between is named over itself.
 *
 * Throws "circular link" when a flow comes back to a node it left: columns can't draw a loop.
 */
export function sankeyPlaces(
  graph: SankeyGraph,
  box: { width: number; height: number },
  format: (v: number) => string,
  measure: MeasureText,
): { nodes: PlacedNode[]; links: PlacedLink[] } {
  const { nodes, links } = graph;
  if (nodes.length === 0 || box.width <= 0 || box.height <= 0) return { nodes: [], links: [] };

  // A name over a quarter of the chart wraps, which leaves a phone's links their room.
  const texts = nodes.map((n): SankeyText => {
    const wrapped = measure(n.label, LABEL_SIZE, 500) > box.width / 4 ? wrapName(n.label) : null;
    return { lines: wrapped ?? [n.label], value: format(n.value) };
  });
  const room = (side: SankeySide) =>
    Math.max(
      0,
      ...nodes.flatMap((n, i) =>
        n.side === side
          ? [
              ...texts[i].lines.map((line) => measure(line, LABEL_SIZE, 500)),
              measure(texts[i].value ?? "", LABEL_SIZE),
            ]
          : [],
      ),
    ) + LABEL_GAP;
  const [left, right] = [room("start"), room("end")];
  const middles = nodes.some((n) => n.side === "middle");
  const top = middles ? OVER : 0;
  const width = Math.max(NODE_WIDTH * 2, box.width - left - right);
  const height = Math.max(1, box.height - top);

  const most = Math.max(
    ...(["start", "middle", "end"] as const).map((s) => nodes.filter((n) => n.side === s).length),
  );
  const { nodes: placed, links: drawn } = sankeyLayout<{ id: number }, object>(
    {
      nodes: nodes.map((n) => ({ id: n.i })),
      links: links.map(({ source, target, value }) => ({ source, target, value })),
    },
    {
      size: [width, height],
      nodeId: (n: { id: number }) => n.id,
      nodeAlign: sankeyJustify,
      nodeWidth: NODE_WIDTH,
      // Many nodes share at most half the height as gaps, so the flows keep the other half.
      nodePadding: Math.min(28, (height * 0.5) / Math.max(1, most - 1)),
    },
  );

  const at = nodes.map((n, i) => {
    const { x0 = 0, y0 = 0, y1 = 0 } = placed[i];
    return { ...n, x: left + x0, y: top + y0, height: y1 - y0 };
  });
  const named = new Map<number, PlacedNode["text"]>();
  for (const side of ["start", "end"] as const) {
    const column = at.filter((n) => n.side === side);
    const labels = stackLabels(
      column.map((n) => ({ value: n.value, mid: n.y + n.height / 2, text: texts[n.i] })),
      box.height,
    );
    column.forEach((n, i) => {
      const text = labels[i];
      const x = side === "start" ? n.x - LABEL_GAP : n.x + NODE_WIDTH + LABEL_GAP;
      named.set(n.i, text && { ...text, x });
    });
  }
  for (const n of at.filter((d) => d.side === "middle")) {
    const over = at.filter((d) => d.x === n.x && d.y < n.y).map((d) => d.y + d.height);
    if (n.y - Math.max(0, ...over) < LABEL_LINE) {
      named.set(n.i, null);
      continue;
    }
    const value = format(n.value);
    const name = measure(n.label, LABEL_SIZE, 500);
    const both = name + 4 + measure(value, LABEL_SIZE);
    const columns = [...new Set(at.map((d) => d.x))].sort((a, b) => a - b);
    const fits = both <= columns[1] - columns[0] - LABEL_GAP;
    const half = (fits ? both : name) / 2;
    const x = Math.max(half, Math.min(box.width - half, n.x + NODE_WIDTH / 2));
    named.set(n.i, { lines: [n.label], value: fits ? value : null, x, y: n.y - OVER / 2 });
  }

  return {
    nodes: at.map((n) => ({ ...n, text: named.get(n.i) ?? null })),
    links: links.map((link, i) => ({
      ...link,
      x0: at[link.source].x + NODE_WIDTH,
      x1: at[link.target].x,
      y0: top + (drawn[i].y0 ?? 0),
      y1: top + (drawn[i].y1 ?? 0),
      width: Math.max(1, drawn[i].width ?? 0),
    })),
  };
}

/**
 * A link's shape, level where it leaves and meets its nodes. Filled, because a stroke this thick
 * folds over itself where a phone leaves the columns closer than the link is wide.
 */
export function linkPath({ x0, x1, y0, y1, width }: PlacedLink): string {
  const bend = (x0 + x1) / 2;
  const half = width / 2;
  return [
    `M${x0},${y0 - half}C${bend},${y0 - half} ${bend},${y1 - half} ${x1},${y1 - half}`,
    `V${y1 + half}C${bend},${y1 + half} ${bend},${y0 + half} ${x0},${y0 + half}Z`,
  ].join("");
}
