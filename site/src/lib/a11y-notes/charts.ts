import type { A11yNote } from "#lib/a11y-notes.js";

/** The plot keys every cartesian chart shares, from the kit's ChartPlot. */
const chartKeys: A11yNote["keys"] = [
  { keys: ["Tab"], does: "Moves focus to the plot." },
  { keys: ["ArrowRight", "ArrowDown"], does: "Shows the next point's tooltip." },
  { keys: ["ArrowLeft", "ArrowUp"], does: "Shows the previous point's tooltip." },
  { keys: ["Home", "End"], does: "Shows the first or last point." },
  { keys: ["Esc"], does: "Hides the tooltip." },
];

const LABELS =
  "labels translates every word the chart writes itself, the summary and the hidden table included.";

export const chartNotes: Record<string, A11yNote> = {
  // Charts
  "area-chart": {
    keys: chartKeys,
    notes: [
      'The plot is named by label, "Area chart" by default. A summary follows the name: the range, then each series\' first, last, low and high value.',
      "The keys read out the point they land on and show the same tooltip as hover.",
      "A hidden table lists every point for a screen reader to browse.",
      "With reduced motion on, the area draws in place without the reveal.",
    ],
  },
  "line-chart": {
    keys: chartKeys,
    notes: [
      'The plot is named by label, "Line chart" by default. A summary follows the name: the range, then each series\' first, last, low and high value.',
      "The keys read out the point they land on and show the same tooltip as hover.",
      "A hidden table lists every point for a screen reader to browse.",
      "With reduced motion on, the line draws in place without the reveal.",
    ],
  },
  "bar-chart": {
    keys: chartKeys,
    notes: [
      'The plot is named by label, "Bar chart" by default. A summary follows the name: the range, then the first, last, low and high value.',
      "The keys read out the bar they land on and show the same tooltip as hover.",
      "A hidden table lists every bar for a screen reader to browse. xLabel and yLabel name its columns.",
      "Lines over the bars are read out with them, in the same tooltip and the same table.",
      "With reduced motion on, the bars show without growing in.",
    ],
  },
  "time-series-chart": {
    keys: chartKeys,
    notes: [
      "The plot is named by ariaLabel, or by label without one. A summary follows the name: the date range, then each line's first, last, low and high value.",
      "The keys read out the day they land on and show the same tooltip as hover.",
      "A hidden table lists every day for a screen reader to browse.",
    ],
  },
  "funnel-chart": {
    keys: chartKeys,
    notes: [
      'The plot is named by label, "Funnel chart" by default. A summary follows the name: the range, then the first, last, low and high of the values and of the shares.',
      "The keys read out the stage they land on and show the same tooltip as hover.",
      "A hidden table lists every stage with its value and its share of the first. xLabel and yLabel name its columns.",
      LABELS,
      "With reduced motion on, the stages show without growing in.",
    ],
  },
  "waterfall-chart": {
    keys: chartKeys,
    notes: [
      'The plot is named by label, "Waterfall chart" by default. A summary follows the name: the range, then the first, last, low and high of the changes and of the running total.',
      "The keys read out the bar they land on, its change and the running total after it.",
      "A rise reads with a plus and a fall with a minus, so green and red are never the only sign.",
      "A hidden table lists every bar for a screen reader to browse. xLabel, yLabel and totalLabel name its columns.",
      LABELS,
      "With reduced motion on, the bars show without growing in.",
    ],
  },
  "heatmap-chart": {
    keys: [
      { keys: ["Tab"], does: "Moves focus to the plot." },
      {
        keys: ["ArrowDown", "ArrowUp"],
        does: "Shows the next or previous day, or the cell below or above.",
      },
      {
        keys: ["ArrowRight", "ArrowLeft"],
        does: "Shows the same weekday a week on or back, or the cell beside.",
      },
      { keys: ["Home", "End"], does: "Shows the first or last cell." },
      { keys: ["Esc"], does: "Hides the tooltip." },
    ],
    notes: [
      'The plot is named by label, "Calendar heatmap" or "Heatmap" by default. A summary follows the name: the range, then the first, last, low and high value.',
      'The keys read out the cell they land on and show the same tooltip as hover. A cell with no row reads "No data", and a zero reads as 0.',
      "A hidden table lists every cell for a screen reader to browse. xLabel and yLabel name its columns.",
      LABELS,
      "With reduced motion on, the cells show without the reveal.",
    ],
  },
  "treemap-chart": {
    keys: chartKeys,
    notes: [
      'The plot is named by label, "Treemap" by default. A summary follows the name: the range, then the first, last, low and high of the values and of the shares.',
      "The keys go through the tiles group by group, from the largest down. They read out the tile they land on with its group, and show the same tooltip as hover.",
      "A tile too small for its name still has it in the tooltip and in the hidden table.",
      "Each label is black or white, whichever reads better on its tile, so it keeps at least 4.5:1 on any colour.",
      LABELS,
      "With reduced motion on, the tiles show without growing in.",
    ],
  },
  "sankey-chart": {
    keys: chartKeys,
    notes: [
      'The plot is named by label, "Sankey chart" by default. A summary follows the name: the range, then the first, last, low and high of the links.',
      "The keys go to a node, then to each link that leaves it, then to the next node. They light the same path and show the same tooltip as hover.",
      "A hidden table lists every node and link in that order. xLabel and yLabel name its columns.",
      LABELS,
      "With reduced motion on, the links show without the reveal.",
    ],
  },
  "radar-chart": {
    keys: chartKeys,
    notes: [
      'The plot is named by label, "Radar chart" by default. A summary follows the name: the first and last axis, then each series\' first, last, low and high value.',
      "The keys go round the axes clockwise. They read out each series' value on the axis and show the same tooltip as hover.",
      "A hidden table lists every axis with its values. xLabel names its first column.",
      "A name cut short on a narrow screen is whole in the tooltip, the readout and the table.",
      LABELS,
      "With reduced motion on, the shapes show without growing from the centre.",
    ],
  },
  "radial-bar-chart": {
    keys: chartKeys,
    notes: [
      'The plot is named by label, "Radial bar chart" by default. A summary follows the name: the range, then the first, last, low and high value.',
      "The keys go round the bars clockwise. They read out the bar they land on and show the same tooltip as hover.",
      "A hidden table lists every bar for a screen reader to browse. xLabel and yLabel name its columns.",
      LABELS,
      "With reduced motion on, the bars show without growing from the centre.",
    ],
  },
  "scatter-chart": {
    keys: [
      { keys: ["Tab"], does: "Moves focus to the plot." },
      { keys: ["ArrowRight", "ArrowLeft"], does: "Shows the next point to the right or left." },
      { keys: ["ArrowUp", "ArrowDown"], does: "Shows the next point up or down." },
      { keys: ["Home", "End"], does: "Shows the point furthest left or right." },
      { keys: ["Esc"], does: "Hides the tooltip." },
    ],
    notes: [
      'The plot is named by label, "Scatter chart" by default. A summary follows the name, with each measure\'s first, last, low and high from left to right.',
      "The keys read out the point they land on, its group and its size included. Holding one arrow passes through every point.",
      "A hidden table lists every point from left to right. nameLabel, xLabel, yLabel and sizeLabel name its columns.",
      LABELS,
      "With reduced motion on, the points show without fading in.",
    ],
  },
  "donut-chart": {
    notes: [
      'The chart is an image named by centerLabel and the total, like "Revenue: 12,400 total". The slices aren\'t in the name, so list them in text or a legend.',
      "With reduced motion on, the slices show without sweeping in.",
    ],
  },
  "ring-chart": {
    notes: [
      'The chart is an image named "Total" and the sum, unless you pass ariaLabel. The rings aren\'t in the name.',
      "With reduced motion on, the rings show without sweeping in.",
    ],
  },
  "gauge-chart": {
    notes: [
      'The gauge is an image named by its value, like "Gauge at 72%". Pass ariaLabel to say what it measures.',
      "With reduced motion on, the arc shows without filling in.",
    ],
  },
  "number-chart": {
    notes: [
      "The number is plain text. With reduced motion on, it shows the final value with no count.",
      'The change reads with its direction, like "up 8%" or "down 1%". The arrow itself is hidden.',
      "The share rail is an image named by its label and percent.",
    ],
  },
  sparkline: {
    keys: chartKeys,
    notes: [
      'A sparkline is named by label, "Sparkline" by default, with a summary of its range, first, last, low and high value.',
      "The arrow keys step through its points and show the same tooltip as on hover, and read out the point.",
      "With bare set, it's hidden from screen readers and takes no focus.",
    ],
  },
  "stat-card": {
    notes: [
      'The label and value are plain text. The trend chart is an image named by the label plus "trend".',
      "The change arrow is hidden from screen readers.",
    ],
  },
  "chart-variants": {
    notes: [
      "A Legend is a list of each row's label and value. Its rows take no focus, and hovering one highlights its series.",
    ],
  },
};
