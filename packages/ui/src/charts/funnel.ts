export type FunnelStage = { label: string; value: number; color?: string };

/** A stage with its index, its share of the first stage and of the one before it, both 0 to 1. */
export type FunnelRow = FunnelStage & { i: number; share: number; kept: number | null };

export function funnelStages(data: FunnelStage[]): FunnelRow[] {
  const first = data[0]?.value ?? 0;
  return data.map((d, i) => ({
    ...d,
    i,
    share: first > 0 ? d.value / first : 0,
    kept: i > 0 && data[i - 1].value > 0 ? d.value / data[i - 1].value : null,
  }));
}

/** 0.124 reads "12%". Under 10% keeps one decimal, so 1.4% and 0.6% don't both read "1%". */
export function shareText(share: number): string {
  // The reader's own locale, like the values beside it: "8.5%" is "8,5 %" in French.
  return share.toLocaleString(undefined, {
    style: "percent",
    maximumFractionDigits: share >= 0.1 ? 0 : 1,
  });
}

/** The closed shape between two stages, flat where it leaves and meets a bar. */
export function funnelJoin(join: {
  /** Where one bar ends and the next starts, along the funnel. */
  from: number;
  to: number;
  /** The funnel's centre line, across it. */
  mid: number;
  start: number;
  end: number;
  vertical: boolean;
  /** How far the join runs under both bars, so their rounded corners sit on the tint. */
  tuck?: number;
}): string {
  const { from, to, mid, vertical, tuck = 8 } = join;
  const [s, e] = [join.start / 2, join.end / 2];
  const bend = (from + to) / 2;
  const at = (along: number, across: number) =>
    vertical ? `${across},${along}` : `${along},${across}`;
  return [
    `M${at(from - tuck, mid - s)}L${at(from, mid - s)}`,
    `C${at(bend, mid - s)} ${at(bend, mid - e)} ${at(to, mid - e)}`,
    `L${at(to + tuck, mid - e)}L${at(to + tuck, mid + e)}L${at(to, mid + e)}`,
    `C${at(bend, mid + e)} ${at(bend, mid + s)} ${at(from, mid + s)}`,
    `L${at(from - tuck, mid + s)}Z`,
  ].join("");
}
