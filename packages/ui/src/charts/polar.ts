/** The space around a round chart: how big it can be while every name beside it still fits. */

export const TAU = Math.PI * 2;
/** The names' size and line height, in px. */
export const POLAR_TEXT = 11;
export const POLAR_LINE = 14;

export type PolarLabel = {
  i: number;
  /** The name, wrapped. A last line of `values` follows it. */
  lines: string[];
  /** The first line's middle, from the chart's centre. */
  x: number;
  y: number;
  anchor: "start" | "middle" | "end";
  width: number;
};

export type PolarLayout = { radius: number; cx: number; cy: number; labels: PolarLabel[] };

/** The angle of point `i`, clockwise from the top. */
export const polarAngle = (i: number, count: number) => (i / Math.max(1, count)) * TAU;

/** A clockwise angle and a radius as x and y from the centre. */
export function polarPoint(angle: number, radius: number): { x: number; y: number } {
  return { x: Math.sin(angle) * radius, y: -Math.cos(angle) * radius };
}

/** The point whose angle is nearest to `dx`, `dy` from the centre. */
export function nearestAngle(dx: number, dy: number, count: number): number {
  const angle = (Math.atan2(dx, -dy) + TAU) % TAU;
  return Math.round((angle / TAU) * count) % count;
}

/**
 * How wide a text runs. It errs on the wide side, and needs no browser, so the server and the page
 * lay a chart out the same way.
 */
export function textWidth(text: string, size = POLAR_TEXT): number {
  let ems = 0;
  for (const char of text) {
    if (/[ijlftI.,:;'|!() ]/.test(char)) ems += 0.36;
    else if (/[mwMW@%]/.test(char)) ems += 0.95;
    else if (/[A-Z&]/.test(char)) ems += 0.74;
    else if (/[\u1100-\uffdc]|\p{Extended_Pictographic}/u.test(char)) ems += 1.1;
    else ems += 0.62;
  }
  return ems * size;
}

/** Breaks a name between words, so no line is wider than `max` unless one word is. */
export function wrapName(name: string, max: number): string[] {
  const lines: string[] = [];
  for (const word of name.split(/\s+/)) {
    const last = lines.at(-1);
    if (last !== undefined && textWidth(`${last} ${word}`) <= max) {
      lines[lines.length - 1] = `${last} ${word}`;
    } else lines.push(word);
  }
  return lines;
}

function shorten(name: string, max: number): string {
  if (textWidth(name) <= max) return name;
  let end = name.length;
  while (end > 1 && textWidth(`${name.slice(0, end)}…`) > max) end--;
  return `${name.slice(0, end).trimEnd()}…`;
}

type Box = { i: number; lines: string[]; width: number; height: number; angle: number };
type Placed = Box & { left: number; top: number; anchor: PolarLabel["anchor"] };

function place(box: Box, reach: number): Placed {
  const { x, y } = polarPoint(box.angle, reach);
  const side = Math.sin(box.angle);
  const anchor = Math.abs(side) < 0.2 ? "middle" : side > 0 ? "start" : "end";
  const shift = { start: 0, middle: box.width / 2, end: box.width }[anchor];
  // Over the top a name stands on its point, under the bottom it hangs, and beside it's centred.
  const top = y - (Math.cos(box.angle) + 1) * (box.height / 2);
  return { ...box, left: x - shift, top, anchor };
}

const touching = (a: Placed, b: Placed) =>
  a.left < b.left + b.width + 6 &&
  b.left < a.left + a.width + 6 &&
  a.top < b.top + b.height + 1 &&
  b.top < a.top + a.height + 1;

type Space = { width: number; height: number; gap: number; count: number; round: boolean };

/** The biggest radius that keeps every box inside the space and off the others, if there is one. */
function fit(boxes: Box[], space: Space): PolarLayout | null {
  const corners = Array.from({ length: space.count }, (_, i) => polarAngle(i, space.count));
  for (
    let radius = Math.floor(Math.min(space.width, space.height) / 2);
    radius >= 12;
    radius -= 2
  ) {
    const placed = boxes.map((box) => place(box, radius + space.gap));
    const ends = space.round
      ? [-radius, radius]
      : corners.map((angle) => polarPoint(angle, radius).y);
    const low = Math.min(...ends, ...placed.map((p) => p.top));
    const high = Math.max(...ends, ...placed.map((p) => p.top + p.height));
    const reach = Math.max(radius, ...placed.map((p) => Math.max(-p.left, p.left + p.width)));
    if (high - low > space.height || reach * 2 > space.width) continue;
    if (placed.some((a, i) => placed.slice(i + 1).some((b) => touching(a, b)))) continue;
    return {
      radius,
      cx: space.width / 2,
      cy: (space.height - (high - low)) / 2 - low,
      labels: placed.map((p) => ({
        i: p.i,
        lines: p.lines,
        anchor: p.anchor,
        x: { start: p.left, middle: p.left + p.width / 2, end: p.left + p.width }[p.anchor],
        y: p.top + POLAR_LINE / 2,
        width: p.width,
      })),
    };
  }
  return null;
}

/**
 * Sizes a round chart and places a name at each point. Names wrap when that buys a bigger chart.
 * When there's no room they lose their `values`, then get cut short, then thin out, so what's drawn
 * never overlaps or leaves the space.
 */
export function polarLayout({
  names,
  values,
  width,
  height,
  gap = 10,
  round = false,
}: {
  names: string[];
  /** A line under each name. */
  values?: string[];
  width: number;
  height: number;
  /** From the chart's edge to its names. */
  gap?: number;
  /** A full circle, where a polygon only reaches as far as its corners. */
  round?: boolean;
}): PolarLayout {
  const space = { width, height, gap, round, count: names.length };
  const side = Math.min(width, height);
  const bare = { radius: Math.max(0, side / 2 - gap), cx: width / 2, cy: height / 2, labels: [] };
  if (names.length === 0 || side <= 0) return bare;

  const boxes = (lines: (name: string) => string[], under?: string[], every = 1): Box[] =>
    names.flatMap((name, i) => {
      if (i % every) return [];
      const text = under ? [...lines(name), under[i]] : lines(name);
      return {
        i,
        lines: text,
        width: Math.max(...text.map((line) => textWidth(line))),
        height: text.length * POLAR_LINE,
        angle: polarAngle(i, names.length),
      };
    });
  const best = (under?: string[]) => {
    let found: PolarLayout | null = null;
    for (const max of [Infinity, 110, 84, 60]) {
      const next = fit(
        boxes((name) => wrapName(name, max), under),
        space,
      );
      if (next && next.radius > (found?.radius ?? 0) * 1.08) found = next;
    }
    return found;
  };

  const roomy = (layout: PolarLayout | null) => layout !== null && layout.radius >= side * 0.22;
  const full = best(values);
  if (full && roomy(full)) return full;
  const plain = values ? best() : full;
  if (plain && roomy(plain)) return plain;
  // 2 lines at most, and the second takes the rest of the name so the cut shows.
  const cutTo = (max: number) => (name: string) => {
    const [first, ...rest] = wrapName(name, max);
    return [first, ...(rest.length ? [rest.join(" ")] : [])].map((line) => shorten(line, max));
  };
  for (const every of [1, 2, 3, 4, 6]) {
    for (const max of [72, 48]) {
      const cut = fit(boxes(cutTo(max), undefined, every), space);
      if (cut && roomy(cut)) return cut;
    }
  }
  return plain ?? bare;
}
