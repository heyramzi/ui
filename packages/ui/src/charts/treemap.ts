/*
 * The packing, the label steps and the ink follow Bklit UI's treemap (https://bklit.com),
 * MIT License, Copyright (c) 2026 uixmat.
 */
import { wrapName, type MeasureText } from "#src/charts/text-width.js";

export type TreemapLeaf = { label: string; value: number; color?: string };
/** A group is as big as its children together. */
export type TreemapGroup = { label: string; color?: string; children: TreemapLeaf[] };
export type TreemapItem = TreemapLeaf | TreemapGroup;

export type Box = { x: number; y: number; width: number; height: number };

/** One tile before it has a place. Shares run 0 to 1. */
export type TreemapRow = {
  i: number;
  label: string;
  value: number;
  /** The group's name, or null for a tile that has none. */
  group: string | null;
  color: string;
  /** Its size next to the biggest tile of its group. */
  weight: number;
  share: number;
  groupShare: number | null;
};

export type TreemapBlock = { label: string | null; value: number; rows: TreemapRow[] };

export type TreemapText = { lines: string[]; value: string | null; size: number };
export type TreemapTile = TreemapRow & Box & { text: TreemapText | null };
export type TreemapHead = Box & { label: string; value: string | null };

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
const bySize = (a: { value: number }, b: { value: number }) => b.value - a.value;

/**
 * Groups and tiles, largest first. A plain list is one block in one colour, and each group takes
 * the next series colour. A value of 0 or under has no area, so it has no tile.
 */
export function treemapBlocks(data: TreemapItem[], color: string): TreemapBlock[] {
  const grouped = data.some((d) => "children" in d);
  const own = (d: TreemapItem, i: number) =>
    d.color ?? (grouped ? `var(--chart-series-${(i % 6) + 1})` : color);
  const parts = data.map((d, i) =>
    "children" in d
      ? { label: d.label, leaves: d.children.map((c) => ({ ...c, color: c.color ?? own(d, i) })) }
      : { label: null, leaves: [{ ...d, color: own(d, i) }] },
  );
  const packed = grouped ? parts : [{ label: null, leaves: parts.flatMap((p) => p.leaves) }];
  const blocks = packed
    .map(({ label, leaves }) => {
      const shown = leaves.filter((d) => d.value > 0).sort(bySize);
      return { label, value: sum(shown.map((d) => d.value)), shown };
    })
    .filter((block) => block.value > 0)
    .sort(bySize);
  const total = sum(blocks.map((block) => block.value));
  let i = 0;
  return blocks.map(({ label, value, shown }) => ({
    label,
    value,
    rows: shown.map((d) => ({
      i: i++,
      label: d.label,
      value: d.value,
      group: label,
      color: d.color,
      weight: d.value / shown[0].value,
      share: d.value / total,
      groupShare: label === null ? null : d.value / value,
    })),
  }));
}

/** The longest side over the shortest, for the worst box of a row. */
function worstAspect(row: number[], side: number): number {
  const thickness = sum(row) / side;
  return Math.max(
    ...row.map((area) => {
      const length = area / thickness;
      return Math.max(length / thickness, thickness / length);
    }),
  );
}

/**
 * Squarified treemap (Bruls, Huizing, van Wijk): areas in proportion to `weights`, in their order.
 * Pass them largest first for the squarest boxes.
 */
export function squarify(weights: number[], frame: Box): Box[] {
  const total = sum(weights);
  const areas = weights.map((w) => (total > 0 ? (w / total) * frame.width * frame.height : 0));
  if (!(sum(areas) > 0)) return weights.map(() => ({ ...frame, width: 0, height: 0 }));
  const boxes: Box[] = [];
  let { x, y, width, height } = frame;
  while (boxes.length < areas.length) {
    const side = Math.min(width, height);
    const row = [areas[boxes.length]];
    while (boxes.length + row.length < areas.length) {
      const wider = [...row, areas[boxes.length + row.length]];
      if (worstAspect(wider, side) > worstAspect(row, side)) break;
      row.push(wider[wider.length - 1]);
    }
    const thickness = sum(row) / side;
    const down = width >= height;
    let at = 0;
    for (const area of row) {
      const length = area / thickness;
      boxes.push(
        down
          ? { x, y: y + at, width: thickness, height: length }
          : { x: x + at, y, width: length, height: thickness },
      );
      at += length;
    }
    if (down) {
      x += thickness;
      width -= thickness;
    } else {
      y += thickness;
      height -= thickness;
    }
  }
  return boxes;
}

/** `squarify` with a gap between boxes and none around them. */
function pack(weights: number[], { x, y, width, height }: Box, gap: number): Box[] {
  const half = gap / 2;
  const frame = { x: x - half, y: y - half, width: width + gap, height: height + gap };
  return squarify(weights, frame).map((box) => ({
    x: box.x + half,
    y: box.y + half,
    width: Math.max(0, box.width - gap),
    height: Math.max(0, box.height - gap),
  }));
}

export const LINE = 1.3;
const STEPS = [
  { size: 13, padding: 8 },
  { size: 11, padding: 5 },
];

/**
 * The fullest label a tile has room for: name and value, the name on 2 lines, the name alone, then
 * the same again smaller. Null when none fits, so a label is never cut.
 */
export function treemapText(
  { width, height }: Pick<Box, "width" | "height">,
  name: string,
  value: string,
  measure: MeasureText,
): TreemapText | null {
  const wrapped = wrapName(name);
  const names = wrapped ? [[name], wrapped] : [[name]];
  const variants = [value, null].flatMap((v) => names.map((lines) => ({ lines, value: v })));
  for (const { size, padding } of STEPS) {
    for (const text of variants) {
      const rows = text.lines.length + (text.value === null ? 0 : 1);
      const widest = Math.max(
        ...text.lines.map((line) => measure(line, size, 500)),
        text.value === null ? 0 : measure(text.value, size),
      );
      if (widest + padding * 2 <= width && rows * size * LINE + padding * 2 <= height)
        return { ...text, size };
    }
  }
  return null;
}

/** The strip a group's name takes over its tiles. */
export const HEAD = 22;
export const HEAD_SIZE = 12;

/** Places every tile and group name in a `width` by `height` plot. */
export function treemapLayout(
  blocks: TreemapBlock[],
  { width, height }: { width: number; height: number },
  format: (v: number) => string,
  measure: MeasureText,
): { tiles: TreemapTile[]; heads: TreemapHead[] } {
  const heads: TreemapHead[] = [];
  const plot = { x: 0, y: 0, width, height };
  const frames = pack(
    blocks.map((block) => block.value),
    plot,
    10,
  );
  const tiles = blocks.flatMap((block, at) => {
    let frame = frames[at];
    const { label } = block;
    const name = label === null ? Infinity : measure(label, HEAD_SIZE, 500);
    if (label !== null && name <= frame.width && frame.height >= HEAD * 2) {
      const value = format(block.value);
      const both = name + 6 + measure(value, HEAD_SIZE) <= frame.width;
      heads.push({ ...frame, label, value: both ? value : null });
      frame = { ...frame, y: frame.y + HEAD, height: frame.height - HEAD };
    }
    const boxes = pack(
      block.rows.map((row) => row.value),
      frame,
      2,
    );
    return block.rows.map((row, i) => ({
      ...row,
      ...boxes[i],
      text: treemapText(boxes[i], row.label, format(row.value), measure),
    }));
  });
  return { tiles, heads };
}
