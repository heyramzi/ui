<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import "#src/charts/chart-tokens.css";
	import "#src/charts/time-series-chart.css";
	import { scaleTime } from "d3-scale";
	import { curveMonotoneX } from "d3-shape";
	import {
		Area,
		Axis,
		Chart,
		Grid,
		LinearGradient,
		Spline,
		Svg,
		Tooltip,
		type ChartState,
	} from "layerchart";
	import AxisPill from "#src/charts/axis-pill.svelte";
	import { chartTable } from "#src/charts/chart-a11y.js";
	import Backdrop from "#src/charts/backdrop.svelte";
	import type { ChartBackdrop } from "#src/charts/fills.js";
	import ChartPlot from "#src/charts/chart-plot.svelte";
	import { labelTicks } from "#src/charts/label-ticks.js";
	import { chartLabels, type ChartLabels } from "#src/charts/labels.js";
	import Crosshair from "#src/charts/crosshair.svelte";
	import EdgeFade from "#src/charts/edge-fade.svelte";
	import { resolveEdgeFade } from "#src/charts/edge-fade.js";
	import HoverDots from "#src/charts/hover-dots.svelte";
	import { DOMAIN_MOTION } from "#src/charts/motion.js";
	import Reveal from "#src/charts/reveal.svelte";
	import { sinks } from "#src/charts/stack.js";
	import { valueAxis } from "#src/charts/value-axis.js";
	import ZeroLine from "#src/charts/zero-line.svelte";

	// =========================
	// TYPES
	// =========================
	interface DataPoint {
		date: string;
		value: number;
		value2?: number;
	}

	interface Props {
		data: DataPoint[];
		label?: string;
		label2?: string;
		color?: string;
		color2?: string;
		formatValue?: (v: number) => string;
		formatValue2?: (v: number) => string;
		height?: number;
		/** Clamp Y-axis to 95th percentile so outlier spikes don't flatten normal data */
		softMax?: boolean;
		/** Y-axis floor. Raise above 0 to frame variation around a baseline. Defaults to 0, or lower to fit values below it. */
		yMin?: number;
		/**
		 * Softens the left and right ends of the filled area instead of cutting them off at the plot edge.
		 */

		/*
		 * `true` fades 8% of the width per side, a number sets the fraction (0-0.45), `false` keeps the hard edges.
		 */
		edgeFade?: boolean | number;
		/** Puts a faded pattern behind the plot, in place of the grid lines. */
		backdrop?: ChartBackdrop;
		/** The chart's accessible name. Its date range and values are read after it. */
		ariaLabel?: string;
		/** Translates the words the chart writes itself. */
		labels?: Partial<ChartLabels>;
	}

	// =========================
	// PROPS
	// =========================
	let {
		data,
		label = "Value",
		label2,
		color = "var(--chart-series-1)",
		color2 = "var(--chart-series-2)",
		formatValue = (v) => v.toLocaleString(),
		formatValue2,
		height = 280,
		softMax = false,
		yMin,
		edgeFade = true,
		backdrop,
		ariaLabel = label,
		labels,
	}: Props = $props();

	// =========================
	// STATE
	// =========================
	const propsId = $props.id();
	const gradientId = `hr-ts-${propsId}`;
	let context = $state<ChartState<(typeof chartData)[number]>>();

	// =========================
	// FUNCTIONS
	// =========================
	function day(d: Date): string {
		return d.toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" });
	}

	function tickDay(d: unknown): string {
		const date = d instanceof Date ? d : new Date(String(d));
		return date.toLocaleDateString("en", { month: "short", day: "numeric" });
	}

	function step(i: number | null) {
		if (i === null) context?.tooltip.hide();
		else context?.tooltip.show({ data: chartData[i] });
	}

	// =========================
	// DERIVED
	// =========================
	const words = $derived(chartLabels(labels));
	const fade = $derived(resolveEdgeFade(edgeFade));
	const fadeMask = $derived(fade > 0 ? `url(#${gradientId}-fade)` : undefined);

	let chartData = $derived(
		data.map((d) => ({
			...d,
			dateObj: new Date(d.date),
		})),
	);

	const table = $derived(
		chartTable(
			chartData,
			(d) => day(d.dateObj),
			[
				{ label, value: (d: DataPoint) => d.value },
				...(label2
					? [{ label: label2, value: (d: DataPoint) => d.value2, format: formatValue2 }]
					: []),
			],
			formatValue,
			{ xLabel: words.date, labels: words },
		),
	);

	const allValues = $derived([
		...data.map((d) => d.value),
		...data.flatMap((d) => (d.value2 == null ? [] : [d.value2])),
	]);

	let yMax = $derived.by(() => {
		const absMax = Math.max(...allValues);

		if (!softMax || allValues.length < 10) return absMax;

		const sorted = allValues.filter((v) => v > 0).toSorted((a, b) => a - b);
		if (sorted.length === 0) return absMax;

		const p95 = sorted[Math.floor(sorted.length * 0.95)];
		// Only clamp if the max is significantly larger than p95 (2x+)
		if (absMax > p95 * 2) return p95 * 1.3;
		return absMax;
	});
	const axis = $derived.by(() => {
		const low = yMin ?? Math.min(0, ...allValues);
		return low < 0
			? valueAxis(low, yMax, 6)
			: { domain: [low, yMax] as [number, number], nice: true, ticks: 6 };
	});
	const under = $derived(sinks(chartData, "value"));
	const zero = () => 0;
</script>

<!-- =========================== -->
<!-- TIME SERIES CHART -->
<!-- =========================== -->
<ChartPlot class="hr-ts-chart" height="{height}px" label={ariaLabel} {table} onStep={step}>
	{#if chartData.length === 0}
		<div class="empty"><p>{words.noData}</p></div>
	{:else}
		<Chart
			data={chartData}
			x="dateObj"
			xScale={scaleTime()}
			y="value"
			yDomain={axis.domain}
			yNice={axis.nice}
			padding={{ left: 56, bottom: 36, top: 12, right: 16 }}
			tooltipContext={{ mode: "bisect-x" }}
			motion={DOMAIN_MOTION}
			bind:context
		>
			<Svg aria-hidden="true">
				<Axis placement="left" format={(v) => formatValue(v)} ticks={axis.ticks} />
				<Axis placement="bottom" format={tickDay} ticks={labelTicks(tickDay)} />
				{#if backdrop}
					<Backdrop pattern={backdrop} />
				{:else}
					<Grid y yTicks={axis.ticks} class="hr-ts-grid" />
				{/if}
				<ZeroLine />
				<LinearGradient id={gradientId} vertical>
					{#snippet stopsContent()}
						<stop offset="0%" stop-color={color} stop-opacity={under ? 0.02 : 0.35} />
						<stop offset="100%" stop-color={color} stop-opacity={under ? 0.35 : 0.02} />
					{/snippet}
				</LinearGradient>
				{#if fade > 0}
					<EdgeFade id="{gradientId}-fade" amount={fade} />
				{/if}
				<Crosshair id="{gradientId}-cross" />
				<Reveal>
					<Area
						y0={axis.domain[0] < 0 ? zero : undefined}
						curve={curveMonotoneX}
						fill="url(#{gradientId})"
						mask={fadeMask}
					/>
					<Spline curve={curveMonotoneX} style="stroke: {color}; fill: none" stroke-width="1.5" />
					{#if label2}
						<Spline
							y="value2"
							curve={curveMonotoneX}
							style="stroke: {color2}; stroke-dasharray: 4 4; stroke-width: 1.5; fill: none"
						/>
					{/if}
				</Reveal>
				<HoverDots
					cross="{gradientId}-cross"
					series={[{ key: "value", color }, ...(label2 ? [{ key: "value2", color: color2 }] : [])]}
				/>
				<AxisPill format={tickDay} />
			</Svg>
			<Tooltip.Root>
				{#snippet children({ data: d })}
					<Tooltip.Header value={day(d.dateObj)} />
					<Tooltip.List>
						<Tooltip.Item {label} {color} value={formatValue(d.value)} />
						{#if label2 && d.value2 !== undefined}
							<Tooltip.Item
								label={label2}
								color={color2}
								value={(formatValue2 ?? formatValue)(d.value2)}
							/>
						{/if}
					</Tooltip.List>
				{/snippet}
			</Tooltip.Root>
		</Chart>
	{/if}
</ChartPlot>
