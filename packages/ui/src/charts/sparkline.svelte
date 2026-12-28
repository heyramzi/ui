<script lang="ts" generics="TData extends Record<string, unknown>">
	// =========================
	// IMPORTS
	// =========================
	import "#src/charts/chart-tokens.css";
	import "#src/charts/sparkline.css";
	import {
		Area,
		Bars,
		Chart,
		Highlight,
		LinearGradient,
		Points,
		Spline,
		Svg,
		Tooltip,
		type AnyScale,
		type ChartState,
	} from "layerchart";
	import { chartTable } from "#src/charts/chart-a11y.js";
	import ChartPlot from "#src/charts/chart-plot.svelte";
	import { chartLabels, type ChartLabels } from "#src/charts/labels.js";
	import { scaleBand } from "d3-scale";
	import { curveMonotoneX } from "d3-shape";
	import Reveal from "#src/charts/reveal.svelte";
	import { smoothSeries, type Smoothing } from "#src/charts/smoothing.js";
	import ZeroLine from "#src/charts/zero-line.svelte";

	// =========================
	// TYPES
	// =========================
	interface Props {
		data: TData[];
		xKey: keyof TData & string;
		yKey: keyof TData & string;
		/** `bar` suits a total per period, `area` a level that moves. */
		variant?: "area" | "bar";
		color?: string;
		/** Pixels, or any CSS length such as `calc(30px * var(--scale))`. */
		height?: number | string;
		smooth?: boolean;
		/** Show a dot at the latest point */
		endCap?: boolean;
		/** Show the latest value as inline text */
		showLast?: boolean;
		/**
		 * Ornament mode: no tooltip, no highlight, no end cap, and the plot runs to the edges of its box.
		 */

		/*
		 * For a line inside a control that already states the number and owns the pointer, such as a stat card that links.
		 */
		bare?: boolean;
		/** Runs the plot to the edges of its box and keeps the tooltip, for a chart along the bottom of a card. */
		bleed?: boolean;
		formatValue?: (v: number) => string;
		/** The tooltip's date. */
		formatX?: (v: unknown) => string;
		/** Smooths the drawn line by the window shown, so a year doesn't draw as a barcode. */
		smoothing?: Smoothing;
		/** The accessible name. Its range and values are read after it. Unused when bare. */
		label?: string;
		/** Column header for the x values in the hidden table. Defaults to xKey. */
		xLabel?: string;
		/** Column header for the values in the hidden table, and the tooltip's label. Defaults to yKey. */
		yLabel?: string;
		/** Translates the words the chart writes itself. */
		labels?: Partial<ChartLabels>;
		class?: string;
	}

	// =========================
	// PROPS
	// =========================
	let {
		data: input,
		xKey,
		yKey,
		variant = "area",
		color = "var(--chart-series-1)",
		height = 44,
		smooth = true,
		endCap = true,
		showLast = false,
		bare = false,
		bleed = false,
		formatValue = (v) => v.toLocaleString(),
		formatX = (v) => String(v),
		smoothing,
		label = "Sparkline",
		xLabel,
		yLabel,
		labels,
		class: className,
	}: Props = $props();

	// =========================
	// STATE
	// =========================
	let active = $state<TData | null>(null);
	let context = $state<ChartState<TData>>();

	// ========================= FUNCTIONS ========================= WHY: called from the tooltip header's value expression so it re-runs on every active-point change; an unread {@const} side effect only evaluates once.

	// The microtask defers the state write out of template evaluation.
	function trackActive(d: TData): string {
		queueMicrotask(() => {
			active = d;
		});
		return pointLabel(d);
	}

	function pointLabel(d: TData): string {
		const x = formatX(d[xKey]);
		if (mode === "weekly") return words.weekOf(x);
		return mode === "rolling" ? words.averageTo(x, smoothed.window) : x;
	}

	function step(i: number | null) {
		if (i === null) {
			context?.tooltip.hide();
			active = null;
			return;
		}
		context?.tooltip.show({ data: data[i] });
	}

	// =========================
	// DERIVED
	// =========================
	const words = $derived(chartLabels(labels));
	const uid = `hr-spark-${Math.random().toString(36).slice(2, 8)}`;
	const smoothed = $derived(
		smoothing
			? smoothSeries(input, xKey, [yKey], smoothing)
			: { points: input, mode: "raw" as const, window: 1 },
	);
	const data = $derived(smoothed.points);
	const mode = $derived(smoothed.mode);
	const valueLabel = $derived(
		mode === "rolling" ? words.average(smoothed.window) : (yLabel ?? yKey),
	);
	const table = $derived(
		chartTable(
			data,
			pointLabel,
			[{ label: valueLabel, value: (d: TData) => d[yKey] }],
			formatValue,
			{
				xLabel: xLabel ?? xKey,
				labels: words,
			},
		),
	);
	const curve = $derived(smooth ? curveMonotoneX : undefined);
	// The newest measured point: a gap at the end has no height for the dot to sit at.
	const last = $derived(data.findLast((d) => d[yKey] != null) ?? null);
	const display = $derived(active ?? last);
	const edge = $derived(bare || bleed);
	const bars = $derived(variant === "bar");
	const band = $derived<AnyScale | undefined>(bars ? scaleBand().padding(0.28) : undefined);
	// WHY: a text axis is a band scale, which stops the line half a band short of each edge. A line
	// plots its text points by position instead.
	const texty = $derived(typeof data[0]?.[xKey] === "string");
	const place = $derived(new Map(data.map((d, i) => [d, i])));
	const x = $derived(texty && !bars ? (d: TData) => place.get(d) ?? 0 : xKey);
	const dot = $derived(endCap && !edge && !bars);
	// A bar stands on zero, or its length lies.
	const barDomain = $derived.by(() => {
		const levels = data.map((d) => Number(d[yKey] ?? 0));
		const low = Math.min(0, ...levels);
		return [low, Math.max(0, ...levels) || (low < 0 ? 0 : 1)];
	});
	// Bare and bleed run to the edges: the fill reaches the bottom of the box and the line keeps three pixels of head so its stroke is not cut at the series

	// maximum.
	const padding = $derived(
		edge
			? { top: 3, bottom: 0, left: 0, right: 0 }
			: { top: 4, bottom: 4, left: 0, right: dot ? 6 : 0 },
	);
</script>

<!-- =========================== -->
<!-- SPARKLINE -->
<!-- =========================== -->
<!-- WHY: leaving only resets the hover readout; the keyboard path is ChartPlot's. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class="hr-sparkline {className ?? ''}"
	aria-hidden={bare ? "true" : undefined}
	data-bare={bare ? "" : undefined}
	onpointerleave={(e) => {
		if (e.pointerType !== "touch") active = null;
	}}
>
	{#if data.length > 0}
		<ChartPlot
			class="hr-sparkline-chart"
			height={typeof height === "number" ? `${height}px` : height}
			{label}
			{table}
			onStep={bare ? undefined : step}
		>
			<Chart
				{data}
				{x}
				xScale={band}
				y={yKey}
				yDomain={bars ? barDomain : undefined}
				{padding}
				tooltipContext={{ mode: bars ? "band" : "quadtree-x" }}
				bind:context
			>
				<Svg aria-hidden="true">
					<LinearGradient id={uid} vertical>
						{#snippet stopsContent()}
							<stop offset="0%" stop-color={color} stop-opacity="0.38" />
							<stop offset="100%" stop-color={color} stop-opacity="0" />
						{/snippet}
					</LinearGradient>
					<Reveal bleed={3}>
						{#if bars}
							<Bars rounded="edge" radius={2} style="fill: {color}" />
						{:else}
							<!-- WHY no `y0`: it defaults to the bottom of the plot, which is what
						     a fill under a sparkline wants whatever its domain is. -->
							<Area y1={yKey} {curve} fill="url(#{uid})" />
							<Spline {curve} style="stroke: {color}; fill: none" stroke-width="1.5" />
						{/if}
					</Reveal>
					{#if dot && last}
						<!-- WHY: Points resolves its own data and hands the inner circle pixel coords; Circle's data mode clobbers the sibling Spline's data in -->
						<!-- this layerchart prerelease (and a bare object left the dot at the chart origin). -->
						<Points data={[last]} r={3} fill={color} class="hr-sparkline-end" />
					{/if}
					{#if bars}
						<ZeroLine />
					{/if}
					{#if !bare}
						{#if bars}
							<Highlight
								bar={{ rounded: "edge", radius: 2, fill: color, class: "hr-sparkline-bar" }}
							/>
						{:else}
							<Highlight points={{ fill: color }} lines={false} />
						{/if}
					{/if}
				</Svg>
				{#if !bare}
					<Tooltip.Root>
						{#snippet children({ data: d })}
							<Tooltip.Header value={trackActive(d as TData)} />
							<Tooltip.List>
								<Tooltip.Item
									label={valueLabel}
									value={d[yKey] == null ? words.noData : formatValue(Number(d[yKey]))}
								/>
							</Tooltip.List>
						{/snippet}
					</Tooltip.Root>
				{/if}
			</Chart>
		</ChartPlot>
		{#if showLast && display}
			<span class="hr-sparkline-value" style:color>
				{formatValue(Number(display[yKey]))}
			</span>
		{/if}
	{/if}
</div>
