import type { Example } from "#lib/examples/index.js";

export default [
  {
    name: "backdrop",
    title: "Backdrop",
    note: "Set backdrop to hatch, dots or grid to put a faded pattern behind the lines in place of the grid lines.",
  },
  {
    name: "below-zero",
    title: "Below zero",
    note: "Values under zero get a zero line and a tick below it. The fill of each series reaches to zero, from either side.",
  },
  {
    name: "target",
    title: "A target line",
    note: "Set reference to draw a dashed line at a goal, a budget or a limit. The axis always reaches it.",
  },
] satisfies Example[];
