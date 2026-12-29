import { averageLabel, averageTo, NO_DATA, weekOf } from "#src/charts/smoothing.js";

/** What a series' spoken summary is made from. The figures are already formatted. */
export type SeriesTrend = { name: string; first: string; last: string; low: string; high: string };

/**
 * The words a chart writes itself, on screen and for a screen reader. Pass a partial `labels` prop
 * to translate. A chart reads only the ones it shows.
 */
export type ChartLabels = {
  /** What a screen reader calls the plot, after its name. */
  chart: string;
  noData: string;
  /** The summary's opening, from the first point to the last. */
  range: (first: string, last: string) => string;
  trend: (series: SeriesTrend) => string;
  /** The summary of a series with no value at all. */
  emptySeries: (name: string) => string;
  /** The figure of BarChart and DonutChart while nothing is hovered, and the tooltip's total row. */
  total: string;
  /** DonutChart's share of everything. */
  shareOfTotal: string;
  /** RingChart's share of the ring's `maxValue`. */
  shareOfGoal: string;
  /** AreaChart's and LineChart's figure while there's no point to read. */
  latest: string;
  /** A smoothed line's name, the point a trailing average ends on, and the week a point opens. */
  average: (days: number) => string;
  averageTo: (end: string, days: number) => string;
  weekOf: (start: string) => string;
};

export const DEFAULT_CHART_LABELS: ChartLabels = {
  chart: "chart",
  noData: NO_DATA,
  range: (first, last) => `${first} to ${last}`,
  trend: ({ name, first, last, low, high }) =>
    `${name}: first ${first}, last ${last}, low ${low}, high ${high}.`,
  emptySeries: (name) => `${name}: no data.`,
  total: "Total",
  shareOfTotal: "Share of total",
  shareOfGoal: "Share of goal",
  latest: "Latest",
  average: averageLabel,
  averageTo,
  weekOf,
};

export const chartLabels = (labels?: Partial<ChartLabels>): ChartLabels => ({
  ...DEFAULT_CHART_LABELS,
  ...labels,
});
