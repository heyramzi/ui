import type { Example } from "#lib/examples/index.js";

export default [
  {
    name: "fills",
    title: "Dither, hatch, dots and lines",
    note: "Set fill to swap the solid colour for a dither or a pattern. The dither gets denser along each ring, up to its value.",
  },
  {
    name: "particles",
    title: "Particle entrance",
    note: 'Set reveal="particles" and particles gather into the shape as it draws. DonutChart and FunnelChart take it too. With reduced motion, without WebGL2, or when the chart is out of view as it loads, the chart enters the plain way.',
  },
] satisfies Example[];
