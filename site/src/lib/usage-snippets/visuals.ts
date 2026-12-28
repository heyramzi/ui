/** Usage snippets for the Effects and Charts pages, by slug. */
export const visuals: Record<string, string> = {
  marquee: `
<Marquee bind:paused gap="2.5rem" speed={30} fade="12%">
  {#each names as name (name)}
    <span>{name}</span>
  {/each}
</Marquee>
<button onclick={() => (paused = !paused)}>{paused ? "Play" : "Pause"}</button>
<Marquee overflowOnly class="max-w-56 whitespace-nowrap">{title}</Marquee>`,

  "animated-beam": `
<div bind:this={container} class="relative">
  <div bind:this={from}>A</div>
  <div bind:this={to}>B</div>
  {#if container && from && to}
    <AnimatedBeam containerRef={container} fromRef={from} toRef={to} />
  {/if}
</div>`,

  "in-view": `
<script lang="ts">
  import { fromAction } from "svelte/attachments";
</script>

<InView preset="slide">
  <h2>We listen</h2>
</InView>
<p {@attach fromAction(onInView, () => ({ amount: 0.6, onEnter: () => (seen = true) }))}>Keep scrolling.</p>`,

  "image-comparison": `
<ImageComparison
  class="aspect-video"
  bind:position
  before={{ src: "/before.png", alt: "The page before the redesign" }}
  after={{ src: "/after.png", alt: "The page after the redesign" }}
/>`,

  "area-chart": `
<AreaChart
  data={[{ month: "Jan", revenue: 3200, cost: 1800 }]}
  xKey="month"
  series={[
    { key: "revenue", label: "Revenue", color: "var(--chart-1)" },
    { key: "cost", label: "Cost", color: "var(--chart-3)" },
  ]}
  height={260}
/>`,

  "line-chart": `
<LineChart
  data={[{ day: "Mon", visits: 1240, signups: 120 }]}
  xKey="day"
  series={[
    { key: "visits", label: "Visits", color: "var(--chart-1)" },
    { key: "signups", label: "Signups", color: "var(--chart-2)" },
  ]}
  height={260}
/>`,

  "bar-chart": `
<BarChart
  data={[{ plan: "Pro", users: 1480 }]}
  xKey="plan"
  yKey="users"
  yLabel="Users"
  height={260}
/>`,

  "donut-chart": `
<DonutChart
  data={[{ source: "Direct", visits: 4200, color: "var(--chart-1)" }]}
  valueKey="visits"
  labelKey="source"
  colorKey="color"
  centerLabel="Visits"
/>
<Legend items={[{ label: "Direct", value: 4200, color: "var(--chart-1)" }]} showValue />`,

  "ring-chart": `
<RingChart
  data={[{ label: "Move", value: 520, maxValue: 600, color: "var(--chart-4)" }]}
  size={240}
  defaultLabel="Today"
/>`,

  "gauge-chart": `
<div class="size-44">
  <GaugeChart value={72} label="Health" />
</div>`,

  "number-chart": `
<NumberChart
  label="MRR"
  value={18400}
  delta={8.2}
  direction="up-good"
  formatOptions={{ style: "currency", currency: "USD" }}
/>`,

  sparkline: `
<Sparkline data={[{ i: 0, v: 3 }, { i: 1, v: 4.2 }]} xKey="i" yKey="v" showLast />`,
};
