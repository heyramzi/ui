export type Sides = { left: number; top: number; right: number; bottom: number };

/**
 * How far a canvas may reach past its chart on each side: `bleed`, or less where the nearest
 * scroller ends, so an entrance never makes a page scroll sideways.
 */
export function roomAround(chart: Sides, clip: Sides, bleed: number): Sides {
  const within = (room: number) => Math.max(0, Math.min(bleed, Math.floor(room)));
  return {
    left: within(chart.left - clip.left),
    top: within(chart.top - clip.top),
    right: within(clip.right - chart.right),
    bottom: within(clip.bottom - chart.bottom),
  };
}
