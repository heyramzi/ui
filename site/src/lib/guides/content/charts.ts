import FillsDemo from "#lib/examples/area-chart/fills.svelte";
import fillsSource from "#lib/examples/area-chart/fills.svelte?raw";
import ZeroDemo from "#lib/examples/bar-chart/below-zero.svelte";
import zeroSource from "#lib/examples/bar-chart/below-zero.svelte?raw";
import LinesDemo from "#lib/examples/bar-chart/lines.svelte";
import linesSource from "#lib/examples/bar-chart/lines.svelte?raw";
import type { Guide } from "#lib/guides/types.js";

const first = `<script lang="ts">
  import { LineChart } from "@heyramzi/ui/charts";

  const data = [
    { month: "Jan", won: 12, lost: 5 },
    { month: "Feb", won: 15, lost: 4 },
    { month: "Mar", won: 19, lost: 7 },
    { month: "Apr", won: 17, lost: 3 },
  ];
</script>

<LineChart
  {data}
  xKey="month"
  series={[
    { key: "won", label: "Won" },
    { key: "lost", label: "Lost" },
  ]}
  area={false}
  label="Deals by month"
/>`;

const numbers = `<script lang="ts">
  import { AreaChart } from "@heyramzi/ui/charts";

  const data = [
    { date: new Date(2026, 0, 1), revenue: 31200 },
    { date: new Date(2026, 1, 1), revenue: 33800 },
    { date: new Date(2026, 2, 1), revenue: 38400 },
    { date: new Date(2026, 3, 1), revenue: 36900 },
  ];

  const usd = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
  const month = new Intl.DateTimeFormat("en-US", { month: "short" });
</script>

<AreaChart
  {data}
  xKey="date"
  series={[{ key: "revenue", label: "Revenue" }]}
  formatValue={(v) => usd.format(v)}
  formatX={(v) => month.format(v as Date)}
  label="Revenue by month"
/>`;

const target = `<script lang="ts">
  import { AreaChart } from "@heyramzi/ui/charts";

  const data = [
    { week: "W1", spent: 4200 },
    { week: "W2", spent: 9800 },
    { week: "W3", spent: 16100 },
    { week: "W4", spent: 21400 },
  ];
  const euros = (v: number) => \`€\${v.toLocaleString("en-US")}\`;
</script>

<AreaChart
  {data}
  xKey="week"
  series={[{ key: "spent", label: "Spent" }]}
  reference={{ value: 24000, label: "Budget €24,000", color: "var(--destructive)" }}
  formatValue={euros}
  label="Money spent by week, against the budget"
/>`;

const particles = `<script lang="ts">
  import { DonutChart } from "@heyramzi/ui/charts";

  const data = [
    { work: "Design", hours: 64 },
    { work: "Build", hours: 98 },
    { work: "Meetings", hours: 21 },
  ];
</script>

<DonutChart
  {data}
  valueKey="hours"
  labelKey="work"
  centerLabel="Hours"
  reveal="particles"
/>`;

export default {
  sections: [
    {
      id: "pick",
      title: "Pick a chart",
      body: [
        "Write down the question first. The question picks the chart.",
        {
          table: {
            head: ["The reader asks", "Use"],
            rows: [
              [
                "How did it move?",
                "Use a [line chart](/components/line-chart), or an [area chart](/components/area-chart) when the amount matters. Use a [time series chart](/components/time-series-chart) for real dates.",
              ],
              [
                "Which is biggest?",
                "Use a [bar chart](/components/bar-chart). Past 6 names, or with long ones, set `orientation` to `horizontal`.",
              ],
              [
                "What is it made of, over time?",
                "Use a [bar chart](/components/bar-chart) with `series`. Past 12 periods, use an [area chart](/components/area-chart) with `stacked`.",
              ],
              [
                "What is it made of, right now?",
                "Use a [donut chart](/components/donut-chart) for up to 5 parts. Use a [treemap](/components/treemap-chart) past that, or when the parts come in groups.",
              ],
              [
                "Do 2 units move together?",
                "Use a [bar chart](/components/bar-chart) with [a line over it](#lines-over-bars), like revenue and margin.",
              ],
              [
                "How did we get from A to B?",
                "Use a [waterfall chart](/components/waterfall-chart).",
              ],
              [
                "Where do people drop out?",
                "Use a [funnel chart](/components/funnel-chart) for one path. Use a [sankey chart](/components/sankey-chart) when paths split or merge.",
              ],
              [
                "Does X drive Y?",
                "Use a [scatter chart](/components/scatter-chart). Add `sizeKey` for a third value.",
              ],
              [
                "How do 2 to 4 profiles differ?",
                "Use a [radar chart](/components/radar-chart), with 5 to 8 axes on one scale.",
              ],
              ["Which day or hour?", "Use a [heatmap](/components/heatmap-chart)."],
              [
                "How close are we to the goal?",
                "Use a [gauge](/components/gauge-chart) for one goal. Use a [ring chart](/components/ring-chart) for 2 to 5 measures that each have their own.",
              ],
              [
                "Is this one number good?",
                "Use a [big number](/components/number-chart) or a [stat card](/components/stat-card). Inside a table row, use a [sparkline](/components/sparkline).",
              ],
            ],
          },
        },
        "A [radial bar chart](/components/radial-bar-chart) is a bar chart bent round a circle. It's harder to read than bars, so keep it for the 12 months of a year or the top of a page.",
        "The [chart parts page](/components/chart-variants) has the legend and the smaller pieces. The [recipes](/recipes) page has full charts with their code.",
      ],
    },
    {
      id: "data",
      title: "Give it your data",
      body: [
        "Most charts take the rows you already have. Tell the chart which columns to draw and leave the rows as they are.",
        { code: first, lang: "svelte" },
        {
          list: [
            "`xKey` is the column that runs along the bottom.",
            "`series` is one entry per line, with a name people can read. You can add a `color` to each. A bar chart needs both `label` and `color`.",
            "`yKey` is the short way to draw one column. A line or area chart then shows the column's own name, so use `series` when you want a better one.",
            "`area={false}` takes the tint off a line chart. Do that when lines cross, because 2 tints on top of each other go muddy.",
            "`label` is the name a screen reader says first. Give every chart one. A donut has no `label`, so [put a legend beside it](/docs/accessibility#charts).",
          ],
        },
        "This is what the other charts take.",
        {
          table: {
            head: ["Chart", "What it takes"],
            rows: [
              [
                "Time series",
                "Give it `{ date, value }` rows. Write `date` as text, like `2026-03-01`. Add `value2` and name it with `label2` for a second line.",
              ],
              [
                "Scatter",
                "Give it your rows, with `xKey` and `yKey` on 2 number columns. `nameKey` names a point and `groupKey` colours it.",
              ],
              ["Radar", "Give it your rows, one per axis. `xKey` names the axis."],
              ["Sparkline", "Give it your rows, with `xKey` and one `yKey`."],
              ["Donut", "Give it your rows, with `labelKey` and `valueKey`."],
              [
                "Funnel, radial bar",
                "Give it `{ label, value }` rows. The chart keeps your order.",
              ],
              [
                "Ring",
                "Give it `{ label, value, maxValue }` rows. `maxValue` is that ring's goal.",
              ],
              [
                "Waterfall",
                "Give it `{ label, value }` rows, where `value` is the change. A row with `total: true` stands on zero.",
              ],
              [
                "Heatmap",
                "`{ date, value }` rows draw a calendar. `{ x, y, value }` rows draw a grid.",
              ],
              [
                "Treemap",
                "Give it `{ label, value }` rows. A group has `children` in place of `value`, and they're rows of the same kind.",
              ],
              ["Sankey", "Give it `{ source, target, value }` rows, one per link."],
              ["Gauge", "It takes no rows. `value` is a number from 0 to 100."],
              ["Number chart", "It takes no rows. `value` is the number itself."],
              ["Stat card", "Give it a `value`, plus your rows for the small chart under it."],
            ],
          },
        },
      ],
    },
    {
      id: "numbers",
      title: "Write the numbers",
      body: [
        "A bare 38400 in a tooltip could be dollars or hours. `formatValue` adds the unit everywhere the chart shows a value: the axis, the tooltip and the words a screen reader says. `formatX` does the same for the bottom axis.",
        { code: numbers, lang: "svelte" },
        {
          list: [
            "Name the language, like `en-US` here. Without it, the server and the browser can each pick their own and write 2 different numbers.",
            "The axis shortens a label past 6 characters, so $38,400 reads $38.4K there. The tooltip keeps the whole number.",
            "A scatter chart has `formatX`, `formatY` and `formatSize`. A number chart has `format`. A gauge has `prefix`, `suffix` and `formatOptions`.",
          ],
        },
      ],
    },
    {
      id: "fills",
      title: "Fills and backdrops",
      body: [
        "With `fill`, the chart draws a pattern in place of the plain colour. It works on area, bar, ring, radial bar and donut charts.",
        {
          demo: {
            title: "The 4 fills",
            part: "area-chart",
            component: FillsDemo,
            source: fillsSource.trim(),
          },
        },
        "`backdrop` puts a faded pattern behind an area, line or bar chart. It takes `hatch`, `dots` or `grid`. It replaces the grid lines, so use it where nobody has to read a value off the axis.",
        "Use one effect per chart and 2 on a screen. A pattern should also mean something. `hatch` works for a plan or a forecast beside a chart of real numbers.",
        "For the colours themselves, see [chart colours](/docs/theming#chart-colours).",
      ],
    },
    {
      id: "lines-over-bars",
      title: "Lines over bars",
      body: [
        '`lines` draws lines over the bars, from the same rows. Give a line `axis: "right"` when it has another unit, and its own `format`. Both axes share one zero.',
        {
          demo: {
            title: "Line over bars",
            part: "bar-chart",
            component: LinesDemo,
            source: linesSource.trim(),
          },
        },
        "The bars have to be vertical. A line with no `axis` reads on the same scale as the bars.",
      ],
    },
    {
      id: "below-zero",
      title: "Values below zero",
      body: [
        "You don't have to set anything. When a value goes under zero, the chart draws a zero line and the bars hang from it. Stacked losses pile down, so they never hide a gain.",
        {
          demo: {
            title: "Below zero",
            part: "bar-chart",
            component: ZeroDemo,
            source: zeroSource.trim(),
          },
        },
        "Area, line, time series, scatter and waterfall charts do it too. A donut, a treemap and a sankey chart leave out any value of zero or less, so use bars when you have losses to show.",
      ],
    },
    {
      id: "target",
      title: "A target line",
      body: [
        "`reference` draws a dashed line across an area chart, for a budget, a quota or a limit. The chart makes room for it, even when every value is far below.",
        { code: target, lang: "svelte" },
        "Write the whole label yourself, with the number in it. Leave `color` out unless crossing the line is good or bad news.",
        "Only the area chart has `reference`. The [revenue against target recipe](/recipes#revenue-against-target) shows how to do it with lines and with bars.",
      ],
    },
    {
      id: "entrances",
      title: "Entrances",
      body: [
        "A chart draws itself in when it loads. `reveal` adds an effect on top of that.",
        {
          table: {
            head: ["Value", "What it does"],
            rows: [
              ["`light`", "A glow follows the line as it draws. It works on area and line charts."],
              [
                "`particles`",
                "Small dots gather into the shape. It works on ring, donut and funnel charts.",
              ],
            ],
          },
        },
        { code: particles, lang: "svelte" },
        "Keep it for a landing page or a first visit. On a dashboard people open 10 times a day, the plain entrance is enough.",
        "The chart skips the effect when the person asked for less motion, when the browser has no WebGL2, and when the chart is off screen as it loads. With reduced motion it doesn't animate at all.",
      ],
    },
  ],
} satisfies Guide;
