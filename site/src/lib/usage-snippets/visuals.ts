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

  "text-effect": `
<TextEffect text="Ship the thing." per="char" preset="blur-slide" as="h1" />`,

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

  "animated-group": `
<AnimatedGroup as="ul" preset="blur-slide" stagger={70}>
  {#each rows as row (row)}
    <li>{row}</li>
  {/each}
</AnimatedGroup>`,

  "image-reveal": `
<ImageReveal src={photo?.url} alt="Pink chairs around a meeting table" class="aspect-video rounded-xl" />`,

  "image-comparison": `
<ImageComparison
  class="aspect-video"
  bind:position
  before={{ src: "/before.png", alt: "The page before the redesign" }}
  after={{ src: "/after.png", alt: "The page after the redesign" }}
/>`,

  magnetic: `
<script lang="ts">
  import { fromAction } from "svelte/attachments";
</script>

<button {@attach fromAction(magnetic, () => ({ intensity: 0.5, range: 130 }))}>Book a call</button>`,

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

  "time-series-chart": `
<TimeSeriesChart
  data={[{ date: "2026-07-01", value: 1200, value2: 900 }]}
  label="This period"
  label2="Previous"
  height={280}
/>`,

  "funnel-chart": `
<FunnelChart
  data={[
    { label: "Leads", value: 320 },
    { label: "Calls", value: 140 },
    { label: "Won", value: 32 },
  ]}
  yLabel="Deals"
  height={260}
/>`,

  "waterfall-chart": `
<WaterfallChart
  data={[
    { label: "Opening", value: 42000, total: true },
    { label: "Retainers", value: 31500 },
    { label: "Payroll", value: -28400 },
    { label: "Closing", total: true },
  ]}
  totalLabel="Balance"
  formatValue={(v) => \`$\${v.toLocaleString()}\`}
/>`,

  "heatmap-chart": `
<HeatmapChart
  data={[
    { date: "2026-06-01", value: 6 },
    { date: "2026-06-02", value: 0 },
    { date: "2026-06-04", value: 11 },
  ]}
  yLabel="Tasks"
/>
<HeatmapChart data={[{ x: "9:00", y: "Mon", value: 12 }]} yLabel="Messages" height={220} />`,

  "treemap-chart": `
<TreemapChart
  data={[
    {
      label: "Retainers",
      children: [
        { label: "Northwind", value: 84000 },
        { label: "Fern & Co", value: 52000 },
      ],
    },
    { label: "Projects", children: [{ label: "Harbor", value: 38000 }] },
  ]}
  yLabel="Revenue"
  formatValue={(v) => \`$\${v.toLocaleString()}\`}
/>`,

  "sankey-chart": `
<SankeyChart
  data={[
    { source: "referrals", target: "call", value: 46 },
    { source: "ads", target: "call", value: 38 },
    { source: "call", target: "signed", value: 27 },
    { source: "call", target: "lost", value: 57 },
  ]}
  nodes={[
    { id: "referrals", label: "Referrals" },
    { id: "ads", label: "Google Ads" },
    { id: "call", label: "Discovery call" },
    { id: "signed", label: "Signed", color: "var(--success)" },
    { id: "lost", label: "Lost" },
  ]}
  yLabel="Leads"
/>`,

  "radar-chart": `
<RadarChart
  data={[
    { area: "Budget", last: 8.3, now: 6.4 },
    { area: "Quality", last: 7.9, now: 8.6 },
    { area: "Reply speed", last: 5.4, now: 8.9 },
  ]}
  xKey="area"
  series={[
    { key: "last", label: "Last quarter", color: "var(--chart-3)" },
    { key: "now", label: "This quarter", color: "var(--chart-2)" },
  ]}
  max={10}
/>`,

  "radial-bar-chart": `
<RadialBarChart
  data={[
    { label: "Jan", value: 42 },
    { label: "Feb", value: 38 },
    { label: "Mar", value: 51 },
  ]}
  yLabel="New leads"
/>`,

  "scatter-chart": `
<ScatterChart
  data={[
    { client: "Northwind", hours: 62, margin: 41, revenue: 11800, service: "Retainer" },
    { client: "Harbour Hotel", hours: 118, margin: 12, revenue: 14200, service: "Website" },
  ]}
  xKey="hours"
  yKey="margin"
  sizeKey="revenue"
  nameKey="client"
  groupKey="service"
  xLabel="Hours"
  yLabel="Margin"
  sizeLabel="Revenue"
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

  "stat-card": `
<StatCard
  label="Revenue"
  value={48200}
  delta={12.4}
  caption="vs last month"
  variant="area"
  data={[{ m: "Jan", v: 3200 }]}
  xKey="m"
  yKey="v"
/>`,
};
