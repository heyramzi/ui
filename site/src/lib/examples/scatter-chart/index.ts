import type { Example } from "#lib/examples/index.js";

export default [
  {
    name: "below-zero",
    title: "Values on both sides of zero",
    note: "With negative values on both measures, 2 zero lines split the plot into quarters. Without sizeKey, every point is the same size.",
  },
  {
    name: "backdrop",
    title: "Backdrop",
    note: "Set backdrop to hatch, dots or grid to put a faded pattern behind the points in place of the grid lines.",
  },
] satisfies Example[];
