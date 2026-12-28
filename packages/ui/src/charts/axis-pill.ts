/** The pill's centre: on the hovered point, held inside the plot at both ends. */
export function pillCenter(x: number, width: number, plotWidth: number): number {
  if (width >= plotWidth) return plotWidth / 2;
  return Math.min(plotWidth - width / 2, Math.max(width / 2, x));
}
