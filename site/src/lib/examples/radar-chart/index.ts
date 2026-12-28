import type { Example } from "#lib/examples/index.js";

export default [
  {
    name: "many-axes",
    title: "10 axes with long names",
    note: "Names wrap to give the shapes room, and on a narrow screen they're cut short before they'd touch. The tooltip always has the full name. Without max, the outer ring is the next round number over the data.",
  },
] satisfies Example[];
