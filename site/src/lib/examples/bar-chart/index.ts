import type { Example } from "#lib/examples/index.js";

export default [
  {
    name: "fills",
    title: "Dither, hatch, dots and lines",
    note: "Set fill to swap the solid colour for a dither or a pattern. Each dithered bar is solid at its value and fades toward zero.",
  },
  {
    name: "backdrop",
    title: "Backdrop",
    note: "Set backdrop to hatch, dots or grid to put a faded pattern behind the bars in place of the grid lines.",
  },
  {
    name: "lines",
    title: "A line on its own axis",
    note: 'Pass lines to draw them over the bars, on the same rows. axis: "right" gives a line its own scale, and format its own unit. Both axes share one grid and one zero.',
  },
  {
    name: "capacity",
    title: "Stacked bars and a line",
    note: "Without an axis, a line reads on the bars' scale. The figure above names every colour, so the chart needs no legend.",
  },
  {
    name: "below-zero",
    title: "Below zero",
    note: "Bars under zero hang from a zero line. In a stacked bar, the losses pile down on their own, so they never hide a gain.",
  },
  {
    name: "target",
    title: "A target line",
    note: "Set reference to draw a dashed line at a goal, a budget or a limit. It stands up when the bars run sideways. The axis always reaches it.",
  },
] satisfies Example[];
