<script lang="ts" generics="TData extends Record<string, unknown>">
	// =========================
	// IMPORTS
	// =========================
	import "#src/charts/chart-tokens.css";
	import "#src/charts/polar.css";
	import "#src/charts/radar-chart.css";
	import { Chart, Svg, Tooltip, type ChartState } from "layerchart";
	import { chartTable } from "#src/charts/chart-a11y.js";
	import ChartPlot from "#src/charts/chart-plot.svelte";
	import { entrance } from "#src/charts/entrance.js";
	import { chartLabels, type ChartLabels } from "#src/charts/labels.js";
	import Legend from "#src/charts/legend.svelte";
	import { TOOLTIP_GAP } from "#src/charts/motion.js";
	import { nearestAngle, polarAngle, polarLayout, polarPoint } from "#src/charts/polar.js";
	import PolarNames from "#src/charts/polar-names.svelte";
	import { closedPath, radarPoint, radarRings } from "#src/charts/radar.js";
	import { valueTick } from "#src/charts/primitives/chart-utils.js";
	import { numeric } from "#src/charts/stack.js";

	// =========================
	// TYPES
	// =========================
	type Series = { key: keyof TData & string; label?: string; color?: string };
	type Row = { i: number; source: TData };

	interface Props {
		/** One row per axis, clockwise from the top. 3 to 10 read well. */
		data: TData[];
		/** The key that names each axis. */
		xKey: keyof TData & string;
		/** The value on each axis. Required unless `series` is set. */
		yKey?: keyof TData & string;
		/** One shape per key, up to about 4. Every axis shares one scale from zero. */
		series?: Series[];
		color?: string;
		/** The value at the outer ring. Defaults to a round number over the data. */
		max?: number;
		/** Body height in px, or "fill" to grow to the parent's height (parent must
		 * be a flex column that gives the chart a determinate height). Default 320. */
		height?: number | "fill";
		/** Write each ring's value along the first axis. */
		showRingValues?: boolean;
		/** Name the series under the chart. One series alone has no legend. */
		showLegend?: boolean;
		formatValue?: (v: number) => string;
		/** The chart's accessible name and the hidden data table's caption. */
		label?: string;
		/** Column header for the axes in the hidden table. */
		xLabel?: string;
		/** Translates the words the chart writes itself, screen reader text included. */
		labels?: Partial<ChartLabels>;
		class?: string;
	}

	// =========================
	// PROPS
	// =========================
	let {
		data,
		xKey,
		yKey,
		series: seriesInput,
		color = "var(--chart-series-1)",
		max,
		height = 320,
		showRingValues = true,
		showLegend = true,
		formatValue = (v) => v.toLocaleString(),
		label = "Radar chart",
		xLabel = "Axis",
		labels,
		class: className,
	}: Props = $props();

	// =========================
	// STATE
	// =========================
	let context = $state<ChartState<Row>>();
	let plot = $state<HTMLDivElement>();
	let picked = $state<number | null>(null);
	const progress = entrance(() => plot);

	// =========================
	// FUNCTIONS
	// =========================
	function step(i: number | null) {
		if (i === null) context?.tooltip.hide();
		else context?.tooltip.show({ data: rows[i] });
	}

	/** The axis nearest the pointer, by angle. The centre is on all of them, so it's on none. */
	function point(e: PointerEvent) {
		if (!plot) return;
		const box = plot.getBoundingClientRect();
		const [dx, dy] = [e.clientX - box.left - layout.cx, e.clientY - box.top - layout.cy];
		step(Math.hypot(dx, dy) < 6 ? null : nearestAngle(dx, dy, rows.length));
	}

	/** Where the tooltip hangs: the end of the axis. */
	const tip = (d: Row) => polarPoint(polarAngle(d.i, rows.length), layout.radius);

	function shown(value: unknown): string {
		const n = numeric(value);
		return n === null ? words.noData : formatValue(n);
	}

	// =========================
	// DERIVED
	// =========================
	const words = $derived(chartLabels(labels));
	const rows = $derived(data.map((source, i) => ({ i, source })));
	const names = $derived(data.map((d) => String(d[xKey])));
	const series = $derived(
		seriesInput && seriesInput.length > 0
			? seriesInput.map((s, i) => ({
					key: s.key,
					label: s.label ?? s.key,
					color: s.color ?? `var(--chart-series-${(i % 6) + 1})`,
				}))
			: yKey
				? [{ key: yKey, label: yKey, color }]
				: [],
	);
	const rings = $derived(
		radarRings(
			data.flatMap((d) => series.map((s) => numeric(d[s.key]) ?? 0)),
			max,
		),
	);
	const edge = $derived(rings[rings.length - 1]);
	/** Ring values sit halfway between the first 2 axes, where no point can cover them. */
	const between = $derived(Math.PI / rows.length);
	const width = $derived(context?.width ?? 0);
	const tall = $derived(context?.height ?? 0);
	const layout = $derived(polarLayout({ names, width, height: tall }));
	const fill = $derived(height === "fill");
	const active = $derived(context?.tooltip.data?.i ?? null);
	const shapes = $derived(
		series.map((s) => ({
			...s,
			points: data.map((d, i) => {
				const value = numeric(d[s.key]);
				if (value === null) return null;
				return radarPoint(value * progress.current, i, data.length, edge, layout.radius);
			}),
		})),
	);

	const tick = $derived(valueTick(formatValue, [edge]));
	/** The tooltip opens away from the centre, off the shapes. */
	const leftward = $derived(context?.tooltip.data ? tip(context.tooltip.data).x < -1 : false);
	const table = $derived(
		chartTable(
			data,
			(d) => String(d[xKey]),
			series.map((s) => ({ label: s.label, value: (d: TData) => d[s.key] })),
			formatValue,
			{ xLabel, labels: words },
		),
	);
</script>

<!-- =========================== -->
<!-- RADAR CHART -->
<!-- =========================== -->
<div class={["hr-radar-chart hr-polar-chart", className, { "hr-polar-fill": fill }]}>
	<ChartPlot
		class="hr-chart-body"
		height={fill ? null : `${height}px`}
		{label}
		{table}
		onStep={step}
	>
		{#if data.length === 0}
			<div class="empty"><p>{words.noData}</p></div>
		{:else}
			<!-- WHY: the keyboard path is ChartPlot's. -->
			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<div
				bind:this={plot}
				class="hr-polar-plot"
				onpointermove={point}
				onpointerdown={point}
				onpointerleave={() => step(null)}
			>
				<Chart
					data={rows}
					x={(d: Row) => layout.cx + tip(d).x}
					y={(d: Row) => layout.cy + tip(d).y}
					xDomain={[0, width || 1]}
					yDomain={[tall || 1, 0]}
					tooltipContext={{ mode: "manual" }}
					bind:context
				>
					<Svg aria-hidden="true">
						<g transform="translate({layout.cx} {layout.cy})">
							{#each rings as ring (ring)}
								<path
									class="hr-radar-ring"
									d={closedPath(
										rows.map((d) => radarPoint(ring, d.i, rows.length, edge, layout.radius)),
									)}
								/>
							{/each}
							{#each rows as d (d.i)}
								{const end = $derived(tip(d))}
								<line
									class={["hr-radar-spoke", { active: active === d.i }]}
									x2={end.x}
									y2={end.y}
								/>
							{/each}
							{#each shapes as s, i (s.key)}
								<g class={["hr-radar-series", { dimmed: picked !== null && picked !== i }]}>
									<path
										class="hr-radar-shape"
										d={closedPath(s.points)}
										style:fill={s.color}
										style:stroke={s.color}
									/>
									{#each s.points as p, at (at)}
										{#if p}
											<circle
												class="hr-radar-dot"
												cx={p.x}
												cy={p.y}
												r={active === at ? 6 : 4}
												style:fill={s.color}
											/>
										{/if}
									{/each}
								</g>
							{/each}
							{#if showRingValues}
								{#each rings.slice(0, -1) as ring (ring)}
									{const out = $derived((ring / edge) * layout.radius * Math.cos(between))}
									<text
										class="hr-radar-tick"
										x={out * Math.sin(between)}
										y={-out * Math.cos(between)}
									>
										{tick(ring)}
									</text>
								{/each}
							{/if}
							<PolarNames labels={layout.labels} {active} />
						</g>
					</Svg>
					<Tooltip.Root
						x="data"
						y="data"
						xOffset={TOOLTIP_GAP}
						yOffset={TOOLTIP_GAP}
						anchor={leftward ? "top-right" : "top-left"}
					>
						{#snippet children({ data: d }: { data: Row })}
							<Tooltip.Header value={names[d.i]} />
							<Tooltip.List>
								{#each series as s (s.key)}
									<Tooltip.Item label={s.label} value={shown(d.source[s.key])} color={s.color} />
								{/each}
							</Tooltip.List>
						{/snippet}
					</Tooltip.Root>
				</Chart>
			</div>
		{/if}
	</ChartPlot>
	{#if showLegend && series.length > 1 && data.length > 0}
		<Legend
			items={series.map((s) => ({ label: s.label, value: 0, color: s.color }))}
			layout="horizontal"
			showValue={false}
			bind:hoveredIndex={picked}
		/>
	{/if}
</div>
