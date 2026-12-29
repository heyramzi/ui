<script lang="ts" generics="TData extends Record<string, unknown>">
	// =========================
	// IMPORTS
	// =========================
	import "#src/charts/chart-tokens.css";
	import "#src/charts/line-chart.css";
	import {
		Area,
		Axis,
		Chart,
		LinearGradient,
		Points,
		Spline,
		Svg,
		Tooltip,
		type ChartState,
	} from "layerchart";
	import AxisPill from "#src/charts/axis-pill.svelte";
	import Backdrop from "#src/charts/backdrop.svelte";
	import { chartTable } from "#src/charts/chart-a11y.js";
	import ReferenceLine, { type ChartReference } from "#src/charts/reference-line.svelte";
	import ChartPlot from "#src/charts/chart-plot.svelte";
	import { chartLabels, type ChartLabels } from "#src/charts/labels.js";
	import { curveMonotoneX } from "d3-shape";
	import Crosshair from "#src/charts/crosshair.svelte";
	import EdgeFade from "#src/charts/edge-fade.svelte";
	import { resolveEdgeFade } from "#src/charts/edge-fade.js";
	import Figure from "#src/charts/figure.svelte";
	import type { ChartBackdrop } from "#src/charts/fills.js";
	import HoverDots from "#src/charts/hover-dots.svelte";
	import HoverFocus from "#src/charts/hover-focus.svelte";
	import LoneDots from "#src/charts/lone-dots.svelte";
	import { DOMAIN_MOTION, TOOLTIP_GAP, TOOLTIP_TOP } from "#src/charts/motion.js";
	import { labelTicks, TICK_DROP } from "#src/charts/label-ticks.js";
	import { valueTick } from "#src/charts/primitives/chart-utils.js";
	import Reveal from "#src/charts/reveal.svelte";
	import TailClip from "#src/charts/tail-clip.svelte";
	import { pointerMode } from "#src/charts/plot-x.js";
	import { sinks } from "#src/charts/stack.js";
	import { labelAtEnd, softTop, valueAxis } from "#src/charts/value-axis.js";
	import ZeroLine from "#src/charts/zero-line.svelte";

	// =========================
	// TYPES
	// =========================
	type Series = {
		key: keyof TData & string;
		label?: string;
		color?: string;
	};

	interface Props {
		data: TData[];
		xKey: keyof TData & string;
		yKey?: keyof TData & string;
		series?: Series[];
		color?: string;
		height?: number;
		smooth?: boolean;
		/**
		 * Softens the left and right ends of the gradient fill instead of cutting them off at the plot edge.
		 */

		/*
		 * `true` fades 8% of the width per side, a number sets the fraction (0-0.45), `false` keeps the hard edges.
		 */
		edgeFade?: boolean | number;
		/** A faded pattern behind the series, in place of the grid lines. */
		backdrop?: ChartBackdrop;
		/** `"light"` runs a glow in the series colours along the edge of the entrance. */
		reveal?: "light";
		/** The gradient under each line. Turn it off when several lines cross. */
		area?: boolean;
		/** Draw a ring marker at every data point. */
		showMarkers?: boolean;
		/** Inclusive index where a dashed "in progress" tail begins (e.g. the latest, still-open period). */
		dashFromIndex?: number;
		/** Dash pattern for the tail segment. */
		dashArray?: string;
		/** Sets the scale on the usual values, so one outlier runs off the top and doesn't flatten the rest. */
		softMax?: boolean;
		/** Where the value axis starts. Raise it to look closer at values far from zero. */
		yMin?: number;
		formatValue?: (v: number) => string;
		formatX?: (v: unknown) => string;
		/** A dashed line at a target, budget or limit. The value axis always reaches it. */
		reference?: ChartReference;
		/** The chart's accessible name. Its data range and values are read after it. */
		label?: string;
		/** Column header for the x values in the hidden table. Defaults to xKey. */
		xLabel?: string;
		/** Translates the words the chart writes itself. */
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
		height = 240,
		smooth = true,
		edgeFade = true,
		backdrop,
		reveal,
		area = true,
		showMarkers = false,
		dashFromIndex,
		dashArray = "5 4",
		softMax = false,
		yMin,
		formatValue = (v) => v.toLocaleString(),
		formatX = (v) => String(v),
		reference,
		label = "Line chart",
		xLabel,
		labels,
		class: className,
	}: Props = $props();

	// =========================
	// STATE
	// =========================
	const propsId = $props.id();
	const uid = `hr-line-${propsId}`;
	let active = $state<TData | null>(null);
	let context = $state<ChartState<TData>>();

	// ========================= FUNCTIONS ========================= WHY: called from the tooltip header's value expression so it re-runs on every active-point change; an unread {@const} side effect only evaluates once.

	// The microtask defers the state write out of template evaluation.
	function trackActive(d: TData): string {
		queueMicrotask(() => {
			active = d;
		});
		return formatX(d[xKey]);
	}

	/** A missing point reads as no data, never the 0 Number(null) would claim. */
	function shown(value: unknown): string {
		return value == null ? words.noData : formatValue(Number(value));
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
	const levels = $derived([
		reference?.value ?? 0,
		...data.flatMap((d) => series.map((s) => Number(d[s.key] ?? 0))),
	]);
	const top = $derived(softMax ? softTop(levels) : Math.max(0, ...levels));
	const axis = $derived(
		yMin === undefined || yMin <= 0
			? valueAxis(Math.min(yMin ?? 0, ...levels), top)
			: { domain: [yMin, top] as [number, number], nice: true, ticks: 4 },
	);
	/** The fill stands on zero, or on the axis when it starts above zero. */
	const base = () => Math.max(0, axis.domain[0]);
	const ends = (d: TData) => series.map((s) => Number(d[s.key] ?? 0));
	const curve = $derived(smooth ? curveMonotoneX : undefined);
	const fade = $derived(resolveEdgeFade(edgeFade));
	const fadeMask = $derived(fade > 0 ? `url(#${uid}-fade)` : undefined);
	const fallback = $derived(data.length > 0 ? data[data.length - 1] : null);
	const display = $derived(active ?? fallback);

	const tick = $derived(valueTick(formatValue, axis.domain));
	// WHY: layerchart's domain tween skips a text axis with one name on it, and the point lands on NaN.
	const several = $derived(data.length > 1);
	const tailFrom = $derived(
		dashFromIndex != null && dashFromIndex >= 0 && dashFromIndex < data.length - 1
			? data[dashFromIndex]
			: null,
	);
	const figureRows = $derived(
		display
			? series.map((s) => ({
					value: display[s.key] == null ? "—" : Number(display[s.key]),
					label: s.label,
					color: s.color,
				}))
			: null,
	);
	const table = $derived(
		chartTable(
			data,
			(d) => formatX(d[xKey]),
			series.map((s) => ({ label: s.label, value: (d: TData) => d[s.key] })),
			formatValue,
			{ xLabel: xLabel ?? xKey, labels: words },
		),
	);
</script>

<!-- =========================== -->
<!-- LINE CHART -->
<!-- =========================== -->
<!-- WHY: leaving only resets the hover readout; the keyboard path is ChartPlot's. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class="hr-line-chart {className ?? ''}"
	onpointerleave={(e) => {
		if (e.pointerType !== "touch") active = null;
	}}
>
	{#if figureRows && display}
		<Figure series={figureRows} eyebrow={formatX(display[xKey])} format={formatValue} size="md" />
	{:else}
		<Figure value="—" eyebrow={words.latest} size="md" />
	{/if}

	{#snippet strokes(s: (typeof series)[number])}
		<!-- WHY clips and not two shorter lines: a curve through fewer points bends differently, and the fill leaves it. -->
		<g clip-path={tailFrom ? `url(#${uid}-solid)` : undefined}>
			<Spline
				y={s.key}
				{curve}
				style="stroke: {s.color}; fill: none"
				stroke-width="2"
				stroke-linecap="round"
			/>
		</g>
		{#if tailFrom}
			<g clip-path="url(#{uid}-tail)">
				<Spline
					y={s.key}
					{curve}
					style="stroke: {s.color}; fill: none"
					stroke-width="2"
					stroke-dasharray={dashArray}
				/>
			</g>
		{/if}
	{/snippet}

	<ChartPlot class="hr-chart-body" height="{height}px" {label} {table} onStep={step}>
		{#if data.length === 0}
			<div class="empty"><p>{words.noData}</p></div>
		{:else}
			{#key several}
				<Chart
					{data}
					x={xKey}
					y={series[0]?.key}
					yDomain={axis.domain}
					yNice={axis.nice}
					padding={{ left: 48, bottom: 28, top: 8, right: 12 }}
					tooltipContext={{ mode: pointerMode(data[0]?.[xKey]) }}
					motion={several ? DOMAIN_MOTION : undefined}
					bind:context
				>
					<Svg aria-hidden="true">
						<Axis placement="left" format={(v) => tick(Number(v))} ticks={axis.ticks} />
						<Axis
							placement="bottom"
							tickLength={TICK_DROP}
							format={(v) => formatX(v)}
							ticks={labelTicks(formatX)}
						/>
						{#if backdrop}
							<Backdrop pattern={backdrop} />
						{:else}
							<g class="hr-line-grid">
								<Axis placement="left" grid rule={false} ticks={axis.ticks} format={() => ""} />
							</g>
						{/if}
						<ZeroLine />
						{#if tailFrom}
							<TailClip id={uid} from={tailFrom} />
						{/if}
						{#if fade > 0}
							<EdgeFade id="{uid}-fade" amount={fade} />
						{/if}
						<Crosshair id="{uid}-cross" />
						<HoverFocus>
							<Reveal effect={reveal}>
								{#each series as s, i (s.key)}
									{#if area}
										{const under = $derived(sinks(data, s.key))}
										<LinearGradient id="{uid}-{i}" vertical>
											{#snippet stopsContent()}
												<stop offset="0%" stop-color={s.color} stop-opacity={under ? 0.01 : 0.22} />
												<stop
													offset="100%"
													stop-color={s.color}
													stop-opacity={under ? 0.22 : 0.01}
												/>
											{/snippet}
										</LinearGradient>
										<Area
											y0={base}
											y1={s.key}
											{curve}
											fill="url(#{uid}-{i})"
											mask={fadeMask}
											line={false}
											class="hr-line-area"
										/>
									{/if}
									{@render strokes(s)}
									{#if !showMarkers}
										<LoneDots {data} y={s.key} color={s.color} />
									{:else}
										<Points
											y={s.key}
											r={3}
											fill="var(--background, white)"
											stroke={s.color}
											stroke-width={2}
											class="hr-line-marker"
										/>
									{/if}
								{/each}
							</Reveal>
							{#snippet segment()}
								{#each series as s (s.key)}
									{@render strokes(s)}
								{/each}
							{/snippet}
						</HoverFocus>
						{#if reference}
							<ReferenceLine
								{reference}
								atEnd={labelAtEnd(reference.value, ends(data[0]), ends(data[data.length - 1]))}
							/>
						{/if}
						<HoverDots cross="{uid}-cross" {series} />
						<AxisPill format={formatX} />
					</Svg>
					<Tooltip.Root x="data" y={TOOLTIP_TOP} xOffset={TOOLTIP_GAP}>
						{#snippet children({ data: d })}
							<Tooltip.Header value={trackActive(d as TData)} />
							<Tooltip.List>
								{#each series as s (s.key)}
									<Tooltip.Item label={s.label} value={shown(d[s.key])} color={s.color} />
								{/each}
							</Tooltip.List>
						{/snippet}
					</Tooltip.Root>
				</Chart>
			{/key}
		{/if}
	</ChartPlot>
</div>
