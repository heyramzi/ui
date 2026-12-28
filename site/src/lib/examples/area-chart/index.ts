import type { Example } from "#lib/examples/index.js";

export default [
  {
    name: "two-axes",
    title: "Two value axes",
    note: 'Set axis: "right" on a series to give it its own scale on the right. Both axes share one grid, each axis takes its series\' colour, and the tooltip shows every series for the hovered day.',
  },
  {
    name: "fills",
    title: "Dither, hatch, dots and lines",
    note: "Set fill to swap the gradient for a dither or a pattern in the series colour. The dither is dense along the line and thins to nothing at the baseline.",
  },
  {
    name: "backdrop",
    title: "Backdrop",
    note: "Set backdrop to hatch, dots or grid to put a faded pattern behind the areas in place of the grid lines.",
  },
  {
    name: "light",
    title: "Light entrance",
    note: 'Set reveal="light" and a glow in the series colours rides the edge of the entrance. LineChart takes it too. With reduced motion, without WebGL2, or when the chart is out of view as it loads, the chart enters the plain way.',
  },
] satisfies Example[];
