<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import "#src/charts/chart-tokens.css";
	import "#src/charts/polar.css";
	import "#src/charts/radial-bar-chart.css";
	import { Chart, Svg, Tooltip, type ChartState } from "layerchart";
	import AnimatedValue from "#src/charts/animated-value.svelte";
	import { chartTable } from "#src/charts/chart-a11y.js";
	import ChartPlot from "#src/charts/chart-plot.svelte";
	import { rampDensity } from "#src/charts/dither.js";
	import DitherTile from "#src/charts/dither-tile.svelte";
	import { entrance } from "#src/charts/entrance.js";
	import { FILL_TILES, FILL_TINT, type ChartFill } from "#src/charts/fills.js";
	import { chartLabels, type ChartLabels } from "#src/charts/labels.js";
	import { TOOLTIP_GAP } from "#src/charts/motion.js";
	import PatternTile from "#src/charts/pattern-tile.svelte";
	import {
		nearestAngle,
		polarAngle,
		polarLayout,
		polarPoint,
		textWidth,
	} from "#src/charts/polar.js";
	import PolarNames from "#src/charts/polar-names.svelte";
	import {
		radialBarPath,
		radialMax,
		radialRadius,
		type RadialBar,
	} from "#src/charts/radial-bar.js";

	// =========================
	// TYPES
	// =========================
	type Row = RadialBar & { i: number };

	interface Props {
		/** The bars, clockwise from the top. A bar's `color` overrides the chart's. */
		data: RadialBar[];
		color?: string;
		/** Fills with a dither or a pattern in the bar's colour, in place of the solid colour. */
		fill?: ChartFill;
		/** The value at the end of every track, like a target or 100%. Defaults to a round number
		 * over the data. */
		max?: number;
		/** The empty centre, as a share of the radius from 0 to 0.8. */
		innerRadius?: number;
		/** Body height in px, or "fill" to grow to the parent's height (parent must
		 * be a flex column that gives the chart a determinate height). Default 340. */
		height?: number | "fill";
		/** The centre while no bar is hovered, when a sum of the bars means nothing. Defaults to
		 * their total. */
		resting?: { value: number; label: string };
		formatValue?: (v: number) => string;
		/** The chart's accessible name and the hidden data table's caption. */
		label?: string;
		/** Column header for the bars in the hidden table. */
		xLabel?: string;
		/** Column header for the values in the hidden table, and the tooltip's label. */
		yLabel?: string;
		/** Translates the words the chart writes itself, screen reader text included. */
		labels?: Partial<ChartLabels>;
		class?: string;
	}

	// =========================
	// PROPS
	// =========================
	let {
		data,
		color = "var(--chart-series-1)",
		fill,
		max,
		innerRadius = 0.38,
		height = 340,
		resting,
		formatValue = (v) => v.toLocaleString(),
		label = "Radial bar chart",
		xLabel = "Category",
		yLabel = "Value",
		labels,
		class: className,
	}: Props = $props();

	// =========================
	// STATE
	// =========================
	const propsId = $props.id();
	const uid = `hr-radial-${propsId}`;
	let context = $state<ChartState<Row>>();
	let plot = $state<HTMLDivElement>();
	const progress = entrance(() => plot);

	// =========================
	// FUNCTIONS
	// =========================
	function step(i: number | null) {
		if (i === null) context?.tooltip.hide();
		else context?.tooltip.show({ data: rows[i] });
	}

	/** The bar the pointer is on, its track and its name included. */
	function point(e: PointerEvent) {
		if (!plot) return;
		const box = plot.getBoundingClientRect();
		const [dx, dy] = [e.clientX - box.left - layout.cx, e.clientY - box.top - layout.cy];
		step(Math.hypot(dx, dy) < inner ? null : nearestAngle(dx, dy, rows.length));
	}

	/** Where the tooltip hangs: the end of the track. */
	const tip = (d: Row) => polarPoint(polarAngle(d.i, rows.length), layout.radius);

	const reach = (d: Row) => radialRadius(d.value, top, inner, layout.radius);
	const paint = (d: Row) => {
		const own = d.color ?? color;
		return fill ? `url(#${uid}-${colors.indexOf(own)})` : own;
	};

	/** Each bar is solid at its value and thins toward the centre, on one field for the whole ring. */
	function density(x: number, y: number): number {
		const [dx, dy] = [x - layout.radius, y - layout.radius];
		const end = reach(rows[nearestAngle(dx, dy, rows.length)]);
		return rampDensity((Math.hypot(dx, dy) - inner) / Math.max(1, end - inner), 0.1, 1);
	}

	// =========================
	// DERIVED
	// =========================
	const words = $derived(chartLabels(labels));
	const rows = $derived(data.map((d, i) => ({ ...d, i })));
	const colors = $derived([...new Set(data.map((d) => d.color ?? color))]);
	const top = $derived(
		radialMax(
			data.map((d) => d.value),
			max,
		),
	);
	const width = $derived(context?.width ?? 0);
	const tall = $derived(context?.height ?? 0);
	const values = $derived(data.map((d) => formatValue(d.value)));
	const layout = $derived(
		polarLayout({ names: data.map((d) => d.label), values, width, height: tall, round: true }),
	);
	const inner = $derived(layout.radius * Math.min(0.8, Math.max(0, innerRadius)));
	const grows = $derived(height === "fill");
	const active = $derived(context?.tooltip.data ?? null);
	const middle = $derived(
		active ?? resting ?? { label: words.total, value: data.reduce((sum, d) => sum + d.value, 0) },
	);
	// The number shrinks until the longest one fits, so it never jumps in size under the pointer.
	const longest = $derived(
		Math.max(
			...[...values, formatValue(resting?.value ?? data.reduce((sum, d) => sum + d.value, 0))].map(
				(v) => textWidth(v, 1),
			),
		),
	);
	const size = $derived(Math.min(26, inner * 0.5, (inner * 1.6) / longest));

	/** The tooltip opens away from the centre, off the shapes. */
	const leftward = $derived(context?.tooltip.data ? tip(context.tooltip.data).x < -1 : false);
	const table = $derived(
		chartTable(rows, (d) => d.label, [{ label: yLabel, value: (d) => d.value }], formatValue, {
			xLabel,
			labels: words,
		}),
	);
</script>

<!-- =========================== -->
<!-- RADIAL BAR CHART -->
<!-- =========================== -->
<div class={["hr-radial-chart hr-polar-chart", className, { "hr-polar-fill": grows }]}>
	<ChartPlot
		class="hr-chart-body"
		height={grows ? null : `${height}px`}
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
							{#each colors as own, i (own)}
								{#if fill === "dither"}
									<DitherTile
										id="{uid}-{i}"
										color={own}
										x={-layout.radius}
										y={-layout.radius}
										width={layout.radius * 2}
										height={layout.radius * 2}
										{density}
									/>
								{:else if fill}
									<PatternTile
										id="{uid}-{i}"
										tile={FILL_TILES[fill]}
										color={own}
										tint={FILL_TINT}
									/>
								{/if}
							{/each}
							{#each rows as d (d.i)}
								<path
									class="hr-radial-track"
									d={radialBarPath(d.i, rows.length, inner, layout.radius)}
								/>
							{/each}
							{#each rows as d (d.i)}
								{const end = $derived(inner + (reach(d) - inner) * progress.current)}
								{#if end > inner}
									<path
										class={["hr-radial-bar", { dimmed: active !== null && active.i !== d.i }]}
										style:fill={paint(d)}
										d={radialBarPath(d.i, rows.length, inner, end)}
									/>
								{/if}
							{/each}
							<PolarNames labels={layout.labels} active={active?.i ?? null} {values} />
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
							<Tooltip.Header value={d.label} />
							<Tooltip.List>
								<Tooltip.Item
									label={yLabel}
									value={formatValue(d.value)}
									color={d.color ?? color}
								/>
							</Tooltip.List>
						{/snippet}
					</Tooltip.Root>
				</Chart>
				{#if size >= 11}
					<div
						class="hr-radial-center"
						style:left="{layout.cx}px"
						style:top="{layout.cy}px"
						style:width="{inner * 1.7}px"
						aria-hidden="true"
					>
						<span class="hr-radial-center-value" style:font-size="{size}px">
							<AnimatedValue value={middle.value} format={formatValue} />
						</span>
						<span class="hr-radial-center-label">{middle.label}</span>
					</div>
				{/if}
			</div>
		{/if}
	</ChartPlot>
</div>
