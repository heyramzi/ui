import type { A11yNote } from "#lib/a11y-notes.js";

/** The plot keys every cartesian chart shares, from the kit's ChartPlot. */
const chartKeys: A11yNote["keys"] = [
  { keys: ["Tab"], does: "Moves focus to the plot." },
  { keys: ["ArrowRight", "ArrowDown"], does: "Shows the next point's tooltip." },
  { keys: ["ArrowLeft", "ArrowUp"], does: "Shows the previous point's tooltip." },
  { keys: ["Home", "End"], does: "Shows the first or last point." },
  { keys: ["Esc"], does: "Hides the tooltip." },
];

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
  "donut-chart": {
    keys: [
      { keys: ["Tab"], does: "Moves focus to the chart, when it has 2 slices or more." },
      { keys: ["ArrowRight", "ArrowDown"], does: "Shows the next slice in the middle." },
      { keys: ["ArrowLeft", "ArrowUp"], does: "Shows the previous slice in the middle." },
      { keys: ["Home", "End"], does: "Shows the first or last slice." },
      { keys: ["Esc"], does: "Brings the total back." },
    ],
    notes: [
      'The chart is named by label, or centerLabel, and the total, like "Visits: 10,000". The keys read out the slice they land on.',
      "A hidden table lists every slice that draws. A row at zero isn't in it, so keep a legend beside the chart.",
      "With reduced motion on, the slices show without sweeping in.",
    ],
  },
  "ring-chart": {
    keys: [
      { keys: ["Tab"], does: "Moves focus to the chart, when it has 2 rings or more." },
      { keys: ["ArrowRight", "ArrowDown"], does: "Shows the next ring in the middle." },
      { keys: ["ArrowLeft", "ArrowUp"], does: "Shows the previous ring in the middle." },
      { keys: ["Home", "End"], does: "Shows the first or last ring." },
      { keys: ["Esc"], does: "Brings the total back." },
    ],
    notes: [
      'The chart is named by defaultLabel and the sum, like "Total: 91", unless you pass ariaLabel. The keys read out the ring they land on.',
      "A hidden table lists every ring with its share of the goal. A ring past its goal keeps its real share there, like 107%.",
      "With reduced motion on, the rings show without sweeping in.",
    ],
  },
  "gauge-chart": {
    notes: [
      'The gauge is an image named by its label and percent, like "Health: 72%". A centerValue is read before the percent. ariaLabel replaces the label.',
      "With reduced motion on, the arc shows without filling in.",
    ],
  },
  "number-chart": {
    notes: [
      "The number is plain text. With reduced motion on, it shows the final value with no count.",
      'The change reads with its direction, like "up 8.2%" or "down 0.6%". The arrow itself is hidden.',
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
  "chart-variants": {
    notes: [
      "A Legend is a list of each row's label and value. Its rows take no focus, and hovering one highlights its series.",
    ],
  },
};
