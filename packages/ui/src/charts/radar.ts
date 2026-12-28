import { niceStep } from "#src/charts/dual-axis.js";
import { polarAngle, polarPoint } from "#src/charts/polar.js";

/** The rings behind a radar: the value at each one, the last being the edge. */
export function radarRings(values: number[], max?: number, count = 5): number[] {
  const step = max && max > 0 ? max / count : niceStep(Math.max(0, ...values) / count);
  const rings =
    max && max > 0 ? count : Math.max(1, Math.ceil(Math.max(0, ...values) / step - 1e-9));
  // Rounded so 0.1 x 3 reads 0.3 on its ring.
  return Array.from({ length: rings }, (_, i) => Number((step * (i + 1)).toPrecision(12)));
}

/** Where a value sits on axis `i`. It stops at the centre and at the edge. */
export function radarPoint(value: number, i: number, count: number, max: number, radius: number) {
  const share = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  return polarPoint(polarAngle(i, count), share * radius);
}

/** A closed shape through its points, leaving out the missing ones. */
export function closedPath(points: ({ x: number; y: number } | null)[]): string {
  const there = points.filter((p) => p !== null);
  return there.length ? `M${there.map((p) => `${p.x},${p.y}`).join("L")}Z` : "";
}
