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
  /** The figure of BarChart, DonutChart, HeatmapChart and RadialBarChart while nothing is hovered. */
  total: string;
  /** The two ends of HeatmapChart's legend. */
  less: string;
  more: string;
  /** FunnelChart's share of the first stage. */
  shareOfFirst: string;
  /** FunnelChart's share of the stage before. */
  keptFrom: (stage: string) => string;
  /** The change WaterfallChart's hidden table gives a total. */
  noChange: string;
  /** DonutChart's and TreemapChart's share of everything, and SankeyChart's share of all that flows in. */
  shareOfTotal: string;
  /** TreemapChart's share of the tile's group, and SankeyChart's share of the node a link leaves. */
  shareOf: (name: string) => string;
  /** RingChart's share of the ring's `maxValue`. */
  shareOfGoal: string;
  /** SankeyChart's name for a link. */
  flow: (source: string, target: string) => string;
  /** The name of a ScatterChart point that has none. */
  point: (n: number) => string;
  /** AreaChart's and LineChart's figure while there's no point to read. */
  latest: string;
  /** The first column of TimeSeriesChart's hidden table. */
  date: string;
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
  less: "Less",
  more: "More",
  shareOfFirst: "Share of first",
  keptFrom: (stage) => `Kept from ${stage}`,
  noChange: "none",
  shareOfTotal: "Share of total",
  shareOfGoal: "Share of goal",
  shareOf: (name) => `Share of ${name}`,
  flow: (source, target) => `${source} to ${target}`,
  point: (n) => `Point ${n}`,
  latest: "Latest",
  date: "Date",
  average: averageLabel,
  averageTo,
  weekOf,
};

export const chartLabels = (labels?: Partial<ChartLabels>): ChartLabels => ({
  ...DEFAULT_CHART_LABELS,
  ...labels,
});
