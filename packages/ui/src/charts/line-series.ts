/** One line of a LineChart or an AreaChart. */
export type LineSeries<K extends string = string> = {
  key: K;
  label?: string;
  color?: string;
  /** Dashes the whole line, for a series that isn't the subject: a debt, a plan, last year. */
  dashed?: boolean;
  /** `false` draws the line alone. Several fills that overlap turn muddy. */
  area?: boolean;
};

/** The headline while no point is hovered, like a period total. */
export type ChartResting<K extends string = string> = {
  value?: number;
  /** One figure per series, side by side in its colour. */
  values?: Partial<Record<K, number>>;
  label: string;
};

/** The dash of a `dashed` series. */
export const SERIES_DASH = "5 4";

/** Every series with its name and colour settled. `only` is the one a chart draws from `yKey`. */
export function nameSeries<S extends LineSeries>(
  input: S[] | undefined,
  only: S | undefined,
): (S & { label: string; color: string })[] {
  const list = input?.length ? input : only ? [only] : [];
  return list.map((s, i) => ({
    ...s,
    label: s.label ?? s.key,
    color: s.color ?? `var(--chart-series-${(i % 6) + 1})`,
  }));
}
