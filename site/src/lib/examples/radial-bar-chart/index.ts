import type { Example } from "#lib/examples/index.js";

export default [
  {
    name: "target",
    title: "A track that ends at a target",
    note: "Set max to end every track at the same goal, 100% here. A colour of its own picks out the one person over 90%, and resting puts an average in the centre where a total would mean nothing.",
  },
  {
    name: "fills",
    title: "Dither, hatch, dots and lines",
    note: "Set fill to swap the solid colour for a dither or a pattern. Each dithered bar is solid at its value and thins toward the centre.",
  },
] satisfies Example[];
