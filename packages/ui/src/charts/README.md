# @heyramzi/ui/charts

Svelte 5 charts on [LayerChart](https://layerchart.com): area, line, bar, funnel, waterfall, heatmap, treemap, sankey, scatter, radar, radial bars, donut, ring, gauge, sparkline, time series and stat cards. One set of tokens, a crosshair tooltip the arrow keys can step through, a named plot with a spoken summary and a hidden data table on every cartesian chart, and an entrance sweep that respects `prefers-reduced-motion`.

Live demos: [ui.heyramzi.com/charts](https://ui.heyramzi.com/charts).

## Install

```
pnpm add @heyramzi/ui
```

`svelte` (5.57 or newer) is a peer. LayerChart, d3-scale and d3-shape come with the package.

## Setup

The charts read the shadcn token set (`--foreground`, `--border`, `--popover`, the `--cat-*` hues behind `--chart-1` to `--chart-6`) and a few motion tokens. The quickest way to get all of them is the token sheet from `@heyramzi/ui`:

```css
@import "tailwindcss";
@import "@heyramzi/ui/tokens.css";
@import "@heyramzi/ui/animations";

@source "../node_modules/@heyramzi/ui";
```

The `@source` line matters: the chart markup carries Tailwind classes, and Tailwind only scans your own app unless you point it at the package. If you define the tokens yourself, import only the charts subpath. Dark mode keys off a `.dark` class on `html`.

## Usage

```svelte
<script lang="ts">
  import { AreaChart } from "@heyramzi/ui/charts";

  const data = [
    { month: "Jan", revenue: 3200, cost: 1800 },
    { month: "Feb", revenue: 4100, cost: 2100 },
    { month: "Mar", revenue: 3800, cost: 2400 },
  ];
</script>

<AreaChart
  {data}
  xKey="month"
  series={[
    { key: "revenue", label: "Revenue", color: "var(--chart-1)" },
    { key: "cost", label: "Cost", color: "var(--chart-3)" },
  ]}
  formatValue={(v) => `$${v.toLocaleString()}`}
  height={260}
/>
```

## What is inside

| Export | What it is |
| --- | --- |
| `AreaChart`, `LineChart`, `BarChart` | Cartesian charts with a crosshair, soft edges and an entrance sweep |
| `FunnelChart` | Pipeline stages joined by smooth curves, horizontal or vertical, each with its share of the first |
| `WaterfallChart` | Rises and falls floating between totals, joined by hairlines, above and below zero |
| `HeatmapChart` | A calendar of days or an x by y grid, in shades of one colour, with empty days apart from zero |
| `TreemapChart` | Tiles sized by value, in a list or in one level of groups, each named where the name fits |
| `SankeyChart` | Weighted links between columns of nodes, tinted from their source, with the whole path lit on hover |
| `ScatterChart` | Points on 2 number axes, coloured by group, with a bubble size for a third value |
| `RadarChart` | One to about 4 shapes over 3 to 10 axes, with names that wrap to fit |
| `RadialBarChart` | One bar per category round a centre, all on one scale. For 2 to 5 measures that each have a goal of their own, take `RingChart` |
| `TimeSeriesChart` | Dates on the x axis, a comparison line and a tooltip |
| `DonutChart`, `RingChart`, `GaugeChart` | Round charts, with a hover readout in the middle |
| `Sparkline` | A tiny trend line for tables and cards |
| `StatCard`, `NumberChart`, `TrendPill`, `AnimatedValue` | A headline number that counts up, with a delta that knows whether up is good news |
| `Legend`, `Figure`, `EdgeFade` | Legend rows, a captioned figure frame and an edge mask |
| `ChartContainer`, `ChartTooltip`, `ChartStyle`, `useChart` | The shadcn-style wrapper, for a chart you build yourself on LayerChart |

## Fills and backdrops

| Prop | On | Values |
| --- | --- | --- |
| `fill` | `AreaChart`, `BarChart`, `RingChart`, `RadialBarChart`, `DonutChart` | `"dither"`, `"hatch"`, `"dots"` or `"lines"`, in the series colour. Leave it out for the gradient or the solid colour. A dither thins toward the baseline of an area and toward zero in a bar |
| `backdrop` | `AreaChart`, `LineChart`, `BarChart` | `"hatch"`, `"dots"` or `"grid"`: a pattern in `--chart-grid`, faded on all four sides, in place of the grid lines |

```svelte
<AreaChart {data} xKey="month" yKey="revenue" fill="dither" backdrop="grid" />
```

`stacked` on `AreaChart` sits each series on the one before it, with every `fill`. Negative values pile down from zero, and the tooltip keeps each series' own value.

## Lines over bars

`lines` on `BarChart` draws lines over vertical bars, on the same rows and in the same tooltip. `axis: "right"` gives a line a second axis, and `format` its own unit. With lines, the figure above shows one row's values and names every colour.

```svelte
<BarChart
  {data}
  xKey="month"
  yKey="revenue"
  lines={[{ key: "margin", label: "Margin", axis: "right", format: (v) => `${v}%` }]}
/>
```

## Other languages

`FunnelChart`, `WaterfallChart`, `HeatmapChart`, `TreemapChart`, `SankeyChart`, `RadarChart`, `RadialBarChart` and `ScatterChart` take `labels`, a partial `ChartLabels`. It holds every word they write themselves, on screen and for a screen reader. The English words are in `DEFAULT_CHART_LABELS`. `label`, `xLabel` and `yLabel` name the chart and its columns.

```svelte
<HeatmapChart
  {data}
  locale="fr"
  label="Tâches terminées"
  xLabel="Jour"
  yLabel="Tâches"
  labels={{ less: "Moins", more: "Plus", noData: "Aucune donnée", total: "Total" }}
/>
```

## Hover

`AreaChart`, `LineChart` and `TimeSeriesChart` name the hovered x value in a pill on the x axis. It follows the crosshair and stays inside the plot.

The dither, the patterns, the backdrop and the pill come from [Bklit UI](https://bklit.com) by uixmat, MIT.

## Entrances

| `reveal` | On | What it does |
| --- | --- | --- |
| `"light"` | `AreaChart`, `LineChart` | A glow in the series colours rides the edge of the sweep and leaves a short trail |
| `"particles"` | `RingChart`, `DonutChart`, `FunnelChart` | Particles gather into the shape and land as it draws |

Leave `reveal` out for the plain sweep. The effect is a canvas over the chart, on the same clock as the plain entrance, so the SVG is always there underneath. The canvas and its WebGL context go when the entrance ends. The code for it loads the first time a chart asks.

A chart enters the plain way with reduced motion, without WebGL2, when it's out of view as it mounts, when the effect's code arrives too late, and when 8 others on the page are playing.

Both effects come from [Bklit UI](https://bklit.com) by uixmat, MIT.

## Dashboard

`@heyramzi/ui/charts/dashboard` is the page kit around the charts: the parts a reporting page repeats. It sits on the segmented control, the data table pager and the panel label from the rest of `@heyramzi/ui`.

| Export | What it is |
| --- | --- |
| `DashboardSection`, `PanelGrid`, `StatBand` | A named area, a row of panels side by side, a row of number cards |
| `StatTile` | A number card on `NumberChart`: a delta, a share track, a trend shape behind the figure, an optional link |
| `DetailPanel` (from `@heyramzi/ui/components/list-page`) | A titled panel for a table or chart. The dashed empty state is `EmptyState surface="dashed"` from the same path |
| `DataTable`, `RatingChip` | The one data table: sortable heads (bind `sort`, the `SortState` TableView takes; a new column starts descending), a row that opens, columns that hide on a phone, share bars, loading and empty states. An A to E grade chip |
| `PeriodFilter`, `DAY_WINDOWS` | The 7, 30 and 90 day window, as a filter or as links |
| `CHART_HEIGHT`, `dataTableClass` and friends | The one chart height and the table skin |

```svelte
<script lang="ts">
  import { DashboardSection, StatBand, StatTile } from "@heyramzi/ui/charts/dashboard";
</script>

<DashboardSection title="Revenue" note="Last 30 days">
  <StatBand>
    <StatTile label="Sales" value="$12,480" deltaPct={8.2} direction="up-good" lead />
  </StatBand>
</DashboardSection>
```

## Moving from `@heyramzi/ui/charts`

The charts left `@heyramzi/ui` in its next major. Swap the import and install the new package:

```diff
-import { AreaChart } from "@heyramzi/ui/charts";
+import { AreaChart } from "@heyramzi/ui/charts";
```

Nothing else changed: the same exports, the same props, the same CSS.

## License

MIT
