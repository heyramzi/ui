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
    name: "below-zero",
    title: "Below zero",
    note: "Bars under zero hang from a zero line. In a stacked bar, the losses pile down on their own, so they never hide a gain.",
  },
] satisfies Example[];
