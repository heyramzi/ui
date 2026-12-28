/** One character of a 12px axis label, and the least space between two labels, in px. */
const CHAR = 6;
const GAP = 8;
/** LayerChart's own spacing for a bottom axis. */
const SPACING = 80;

type Scale = {
  range: () => number[];
  domain: () => unknown[];
  ticks?: (count: number) => unknown[];
};

/** Ticks for a bottom axis: every label where they fit, else every second, third and so on. */
export function labelTicks(format: (v: unknown) => string) {
  return (scale: Scale): unknown[] => {
    const [start, end] = scale.range();
    const width = Math.abs(end - start);
    const ticks = scale.ticks ? scale.ticks(Math.round(width / SPACING)) : scale.domain();
    if (!width || ticks.length < 2) return ticks;
    const slot = width / ticks.length;
    const half = ticks.map((v) => (format(v).length * CHAR) / 2);
    const fits = (step: number) =>
      half.every((h, i) => {
        const next = half[i + step];
        return i % step > 0 || next === undefined || h + next + GAP <= step * slot;
      });
    let step = 1;
    while (step < ticks.length && !fits(step)) step += 1;
    return step > 1 ? ticks.filter((_, i) => i % step === 0) : ticks;
  };
}
