import type { ChartState } from "layerchart";

/** Where a row is drawn. A text x axis is a band scale, whose `xGet` is the band's left edge. */
export function plotX<T>(ctx: ChartState<T>, row: T): number {
  return Number(ctx.xGet(row)) + (ctx.xScale.bandwidth?.() ?? 0) / 2;
}

/** The tooltip mode for an x value. The nearest-point modes measure from a band's left edge, so on a text axis they pick a neighbour. */
export function pointerMode(x: unknown): "band" | "quadtree-x" {
  return typeof x === "string" ? "band" : "quadtree-x";
}
