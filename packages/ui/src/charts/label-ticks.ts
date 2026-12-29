/** One character of a 12px axis label, and the least space between two labels, in px. */
const CHAR = 6;
const GAP = 8;
/** How far a label may stick out of the plot before it runs into the value axis, in px. */
const OVERHANG = 12;
/** Drops the bottom labels 5px, clear of the value axis's lowest one. LayerChart's own is 4. */
export const TICK_DROP = 9;
/** LayerChart's own spacing for a bottom axis. */
const SPACING = 80;

type Scale = {
  range: () => number[];
  domain: () => unknown[];
  ticks?: (count: number) => unknown[];
};

/** A time scale jumps from weeks to months, which can leave a narrow plot a single label. */
function enough(ticks: (count: number) => unknown[], width: number): unknown[] {
  const count = Math.round(width / SPACING);
  const first = ticks(count);
  return first.length > 1 ? first : ticks(count * 2 + 1);
}

/** Ticks for a bottom axis: every label where they fit, else every second, third and so on. */
export function labelTicks(format: (v: unknown) => string) {
  return (scale: Scale): unknown[] => {
    const [start, end] = scale.range();
    const width = Math.abs(end - start);
    const ticks = scale.ticks ? enough(scale.ticks, width) : scale.domain();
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
    if (step === 1) return ticks;
    // Start on the first name that stays clear of the value axis. A time tick isn't mid-slot, so it keeps the first.
    const clear = scale.ticks ? 0 : half.findIndex((h, i) => (i + 0.5) * slot - h >= -OVERHANG);
    const from = clear > 0 && clear < step ? clear : 0;
    return ticks.filter((_, i) => i % step === from);
  };
}
