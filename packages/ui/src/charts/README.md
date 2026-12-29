# @heyramzi/ui/charts

Svelte 5 charts on [LayerChart](https://layerchart.com): area, line, bar, donut, ring, gauge, sparkline and stat cards. One set of tokens, a crosshair tooltip the arrow keys can step through, a named plot with a spoken summary and a hidden data table on every cartesian chart, and an entrance sweep that respects `prefers-reduced-motion`.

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
| `DonutChart`, `RingChart`, `GaugeChart` | Round charts, with a hover readout in the middle |
| `Sparkline` | A tiny trend line for tables and cards |
| `NumberChart`, `TrendPill`, `AnimatedValue` | A headline number that counts up, with a delta that knows whether up is good news |
| `Legend`, `Figure`, `EdgeFade` | Legend rows, a captioned figure frame and an edge mask |
| `ChartContainer`, `ChartStyle`, `useChart` | The shadcn-style wrapper, for a chart you build yourself on LayerChart |

## Fills and backdrops

| Prop | On | Values |
| --- | --- | --- |
| `fill` | `AreaChart`, `BarChart`, `RingChart`, `DonutChart` | `"dither"`, `"hatch"`, `"dots"` or `"lines"`, in the series colour. Leave it out for the gradient or the solid colour. A dither thins toward the baseline of an area and toward zero in a bar |
| `backdrop` | `AreaChart`, `LineChart`, `BarChart` | `"hatch"`, `"dots"` or `"grid"`: a pattern in `--chart-grid`, faded on all four sides, in place of the grid lines |

```svelte
<AreaChart {data} xKey="month" yKey="revenue" fill="dither" backdrop="grid" />
```

`stacked` on `AreaChart` sits each series on the one before it, with every `fill`. Negative values pile down from zero, and the tooltip keeps each series' own value. On `BarChart` it's the default, so it's `stacked={false}` that changes something (see "Bars side by side").

## Lines and areas

`LineChart` and `AreaChart` share these.

| Prop | What it does |
| --- | --- |
| `showFigure={false}` | Hides the figures above the plot, for a page that already says them |
| `showLegend` | A dot and a name per series above the plot. Pointing at one fades the others |
| `resting` | The figures while nothing is hovered: `{ value, label }`, or `{ values, label }` with one per series |
| `dashed`, `area: false` on a series | A dashed line, and a line with no fill. On `LineChart`, a series' `area` wins over the chart's |
| `yMax` | Where the value axis ends, like `1` for a share. A value over it runs off the top |
| `xTicks` | The most labels on the x axis |
| `formatTick` | The x axis labels, when the tooltip says more: "2026" under the plot, "June 2026" in the tooltip |
| `xReference` | An upright line at an x value, `{ value, label, color }`, beside `reference` for a target. Outside the data it isn't drawn |
| `details` | Extra tooltip rows, `(row) => { label, value }[]`, as on `BarChart` |
| `showTotal` | A tooltip row that adds the series up, named by `labels.total`. Right-axis series stay out |
| `showMissing={false}` | Drops a series with no value at that x from the tooltip, where it would say "No data". The hidden table keeps its cell |
| `height="fill"` | Takes the height the parent has left. The parent needs a height, or a flex column with a `min-height` |

The rows from `details` and `showTotal` are in the hidden table too.

These are on `LineChart` alone.

| Prop | What it does |
| --- | --- |
| `yTicks` | The value axis's own labels and grid lines, like `[0, 0.5, 1]`. The axis ends on the last one, unless a value or `yMax` says otherwise |
| `joinGaps` | Joins each line across its missing values. Add `showMarkers`, so a reader sees which points were measured |
| `legendIcon` | A snippet drawn beside each name in the legend, given the series. It needs `showLegend` |

```svelte
<LineChart
  data={loans}
  xKey="date"
  series={[
    { key: "flat", label: "Flat" },
    { key: "office", label: "Office", dashed: true },
  ]}
  area={false}
  showFigure={false}
  showLegend
  showTotal
  xReference={{ value: new Date(), label: "Today" }}
  formatX={(d) => monthAndYear.format(d as Date)}
  formatTick={(d) => String((d as Date).getFullYear())}
/>
```

```svelte
<LineChart {data} {series} xKey="week" yTicks={[0, 0.5, 1]} joinGaps showMarkers showLegend>
  {#snippet legendIcon(s)}<img src={logos[s.key]} alt="" class="size-3.5" />{/snippet}
</LineChart>
```

## Bars side by side

`series` on `BarChart` stacks into one bar. `stacked={false}` sets the series side by side, for values that don't add up, and the tooltip then has no total. It works upright and sideways, with every `fill` and with `lines`. `showLegend` puts a dot and a name per series and line above the plot, and pointing at one fades the others.

```svelte
<BarChart
  {data}
  xKey="month"
  series={[
    { key: "in", label: "Cash in", color: "var(--chart-2)" },
    { key: "out", label: "Cash out", color: "var(--chart-3)" },
  ]}
  stacked={false}
  lines={[{ key: "balance", label: "Balance", color: "var(--chart-1)" }]}
  showFigure={false}
  showLegend
/>
```

## Lines over bars

`lines` on `BarChart` draws lines over vertical bars, on the same rows and in the same tooltip. `axis: "right"` gives a line a second axis, and `format` its own unit. With lines, the figure above shows one row's values and names every colour. With `series` alone it shows each part's total.

```svelte
<BarChart
  {data}
  xKey="month"
  yKey="revenue"
  lines={[{ key: "margin", label: "Margin", axis: "right", format: (v) => `${v}%` }]}
/>
```

## Other languages

The charts take `labels`, a partial `ChartLabels`. It holds every word they write themselves, on screen and for a screen reader. The English words are in `DEFAULT_CHART_LABELS`. `label`, `xLabel` and `yLabel` name the chart and its columns. `GaugeChart` writes one word, its `defaultLabel`.

```svelte
<BarChart
  {data}
  xKey="jour"
  yKey="taches"
  label="Tâches terminées"
  xLabel="Jour"
  yLabel="Tâches"
  labels={{ chart: "graphique", noData: "Aucune donnée", total: "Total" }}
/>
```

## Missing values

A `null` is a gap: the line stops, and the tooltip says "No data". `joinGaps` and `showMissing={false}` change that. A value with no neighbour is drawn as a dot. A chart with no rows keeps its height and says "No data".

## Hover

`AreaChart` and `LineChart` name the hovered x value in a pill on the x axis. It follows the crosshair and stays inside the plot.

`hoveredIndex` on `DonutChart`, `RingChart` and `Legend` is bindable. Bind the same variable to a chart and to the list beside it, and pointing at either lights both. It's the row's index in `data`, zero rows counted. Your own list sets it on `pointerenter` and `focus`, and back to `null` on `pointerleave` and `blur`.

```svelte
<DonutChart {data} valueKey="value" labelKey="label" colorKey="color" bind:hoveredIndex={hovered} />
<Legend items={data} bind:hoveredIndex={hovered} />
```

The dither, the patterns, the backdrop and the pill come from [Bklit UI](https://bklit.com) by uixmat, MIT.

## Entrances

| `reveal` | On | What it does |
| --- | --- | --- |
| `"light"` | `AreaChart`, `LineChart` | A glow in the series colours rides the edge of the sweep and leaves a short trail |
| `"particles"` | `RingChart`, `DonutChart` | Particles gather into the shape and land as it draws |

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
| `RatingChip` | A letter grade with its reason on hover. A table of figures is `TableView`, from `components/table-view` |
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

## License

MIT
