/*
 * Ordered (Bayer) dithering: a density from 0 to 1 becomes on or off cells on a pixel grid.
 * Ported from Bklit UI (https://bklit.com), MIT License, Copyright (c) 2026 uixmat.
 */

/** Cell pitch in px. */
export const DITHER_CELL = 3;

const SIZE = 8;

/** The dither repeats every tile, so a pattern this wide joins without a seam. */
export const DITHER_TILE = DITHER_CELL * SIZE;

/** The recursive Bayer matrix, its values spread evenly between 0 and 1. */
export function bayerMatrix(n: 2 | 4 | 8): number[][] {
  let m = [
    [0, 2],
    [3, 1],
  ];
  while (m.length < n) {
    const quarter = (add: number) => m.map((row) => row.map((v) => v * 4 + add));
    const [a, b, c, d] = [quarter(0), quarter(2), quarter(3), quarter(1)];
    m = [...a.map((row, y) => [...row, ...b[y]]), ...c.map((row, y) => [...row, ...d[y]])];
  }
  return m.map((row) => row.map((v) => (v + 0.5) / (n * n)));
}

const MATRIX = bayerMatrix(SIZE);
const wrap = (i: number) => ((i % SIZE) + SIZE) % SIZE;
const unit = (t: number) => Math.min(1, Math.max(0, t));

/** A cell is inked when its density is above this. */
export function ditherThreshold(col: number, row: number): number {
  return MATRIX[wrap(row)][wrap(col)];
}

/** The density `t` of the way between `from` and `to`. */
export function rampDensity(t: number, from: number, to: number): number {
  return unit(from + (to - from) * unit(t));
}

/** One column of cells as path data. Touching cells join, which keeps a dense path short. */
function columnPath(
  col: number,
  firstRow: number,
  endRow: number,
  cell: number,
  density: (cy: number) => number,
): string {
  let path = "";
  let start: number | null = null;
  for (let row = firstRow; row <= endRow; row++) {
    const inked = row < endRow && density((row + 0.5) * cell) > ditherThreshold(col, row);
    if (inked) {
      start ??= row;
    } else if (start !== null) {
      path += `M${col * cell} ${start * cell}h${cell}V${row * cell}h${-cell}z`;
      start = null;
    }
  }
  return path;
}

export interface DitherField {
  width: number;
  height: number;
  cell?: number;
  /** Density at a cell's centre, in px from the field's corner. */
  density: (cx: number, cy: number) => number;
}

/** Every inked cell of a rectangle. */
export function ditherFieldPath({
  width,
  height,
  cell = DITHER_CELL,
  density,
}: DitherField): string {
  if (!(cell > 0 && width > 0 && height > 0)) return "";
  let path = "";
  for (let col = 0; col < Math.ceil(width / cell); col++) {
    path += columnPath(col, 0, Math.ceil(height / cell), cell, (cy) =>
      density((col + 0.5) * cell, cy),
    );
  }
  return path;
}

/** How far angle `a` is along an arc from 0 to `span`. A round cap past either end takes that end. */
export function arcProgress(a: number, span: number): number {
  const turn = Math.PI * 2;
  const at = ((a % turn) + turn) % turn;
  if (span <= 0) return 0;
  if (at <= span) return at / span;
  return at - span < turn - at ? 1 : 0;
}

export type EdgePoint = { x: number; y: number };

const BEZIER_STEPS = 12;

/** The lines d3 draws (M, L and C commands) as straight steps, one run per unbroken line. */
export function flattenLine(d: string): EdgePoint[][] {
  const runs: EdgePoint[][] = [];
  for (const [, command, args] of d.matchAll(/([MLC])([^MLCZ]*)/g)) {
    const n = (args.match(/-?[\d.]+(?:e[-+]?\d+)?/g) ?? []).map(Number);
    if (command === "M") {
      runs.push([{ x: n[0], y: n[1] }]);
      continue;
    }
    const run = runs[runs.length - 1];
    if (command === "L") {
      run.push({ x: n[0], y: n[1] });
      continue;
    }
    const from = run[run.length - 1];
    for (let i = 1; i <= BEZIER_STEPS; i++) {
      const t = i / BEZIER_STEPS;
      const u = 1 - t;
      const at = (p0: number, p1: number, p2: number, p3: number) =>
        u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
      run.push({ x: at(from.x, n[0], n[2], n[4]), y: at(from.y, n[1], n[3], n[5]) });
    }
  }
  return runs;
}

/** How high and how low the line runs inside each cell-wide column, as `[top, bottom]`. */
function columnSpans(run: EdgePoint[], cell: number): Map<number, [number, number]> {
  const spans = new Map<number, [number, number]>();
  for (let i = 1; i < run.length; i++) {
    const [a, b] = [run[i - 1], run[i]];
    const width = b.x - a.x;
    if (width <= 0) continue;
    const yAt = (x: number) => a.y + (b.y - a.y) * unit((x - a.x) / width);
    for (let col = Math.floor(a.x / cell); col < Math.ceil(b.x / cell); col++) {
      const ys = [yAt(col * cell), yAt((col + 1) * cell), ...(spans.get(col) ?? [])];
      spans.set(col, [Math.min(...ys), Math.max(...ys)]);
    }
  }
  return spans;
}

/** How much of the density follows depth under the line; the rest follows height in the plot. */
const BY_DEPTH = 0.35;

/**
 * Cells between a line and its floor, thinning to nothing at the floor. The floor is one height, or
 * one line per run for an area stacked on another, and a line may run under it.
 * They cross both edges by up to one cell, so clip them to the area.
 */
export function areaDitherPath(
  runs: EdgePoint[][],
  floor: number | EdgePoint[][],
  cell = DITHER_CELL,
): string {
  const columns = runs.flatMap((run, i) => {
    const under = typeof floor === "number" ? null : columnSpans(floor[i] ?? [], cell);
    return [...columnSpans(run, cell)].map(([col, line]) => {
      const base = typeof floor === "number" ? [floor, floor] : (under?.get(col) ?? line);
      const rises = line[0] + line[1] <= base[0] + base[1];
      return { col, near: rises ? line[0] : line[1], far: rises ? base[1] : base[0] };
    });
  });
  const span = Math.max(1, ...columns.map(({ near, far }) => Math.abs(far - near)));
  let path = "";
  for (const { col, near, far } of columns) {
    const depth = Math.max(1, Math.abs(far - near));
    const side = near <= far ? 1 : -1;
    const first = Math.floor(Math.min(near, far) / cell);
    const end = Math.ceil(Math.max(near, far) / cell);
    path += columnPath(col, first, end, cell, (cy) => {
      const above = (far - cy) * side;
      return unit((above / span) * (1 - BY_DEPTH) + unit(above / depth) * BY_DEPTH);
    });
  }
  return path;
}
