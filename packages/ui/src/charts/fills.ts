/*
 * The hatch, dots and lines tiles follow Bklit UI's pattern presets (https://bklit.com),
 * MIT License, Copyright (c) 2026 uixmat.
 */

/** What a series is filled with in place of its usual fill. */
export type ChartFill = "dither" | "hatch" | "dots" | "lines";

/** What fills the plot behind the series, in place of the grid lines. */
export type ChartBackdrop = "hatch" | "dots" | "grid";

/** One repeating cell, `size` px a side: a 1px `stroke` or a filled `shape`. */
export type Tile = { size: number } & ({ stroke: string } | { shape: string });

export const FILL_TILES: Record<Exclude<ChartFill, "dither">, Tile> = {
  hatch: { size: 6, stroke: "M-2 1L1 -2M-1 6L6 -1M4 7L7 4" },
  dots: { size: 6, shape: "M1.5 3a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0z" },
  lines: { size: 4, stroke: "M2.5 0V4" },
};

export const BACKDROP_TILES: Record<ChartBackdrop, Tile> = {
  hatch: { size: 8, stroke: "M-2 1L1 -2M-1 8L8 -1M6 9L9 6" },
  dots: { size: 12, shape: "M4.5 6a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0z" },
  grid: { size: 24, stroke: "M23.5 0V24M0 23.5H24" },
};

/** The solid tint under a pattern, so the shape keeps its edges where the pattern is empty. */
export const FILL_TINT = 0.14;
