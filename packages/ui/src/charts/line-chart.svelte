<script lang="ts" generics="TData extends Record<string, unknown>">
	// =========================
	// IMPORTS
	// =========================
	import "#src/charts/chart-tokens.css";
	import "#src/charts/line-chart.css";
	import "#src/charts/chart-fill.css";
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
	import ReferenceLine, {
		type ChartReference,
		type ChartXReference,
	} from "#src/charts/reference-line.svelte";
	import ChartHead from "#src/charts/chart-head.svelte";
	import ChartPlot from "#src/charts/chart-plot.svelte";
	import { chartLabels, type ChartLabels } from "#src/charts/labels.js";
	import { curveMonotoneX } from "d3-shape";
	import type { Snippet } from "svelte";
	import Crosshair from "#src/charts/crosshair.svelte";
	import EdgeFade from "#src/charts/edge-fade.svelte";
	import { resolveEdgeFade } from "#src/charts/edge-fade.js";
	import type { ChartBackdrop } from "#src/charts/fills.js";
	import HoverDots from "#src/charts/hover-dots.svelte";
	import HoverFocus from "#src/charts/hover-focus.svelte";
	import {
		nameSeries,
		SERIES_DASH,
		type ChartResting,
		type LineSeries,
	} from "#src/charts/line-series.js";
	import LoneDots from "#src/charts/lone-dots.svelte";
	import { DOMAIN_MOTION, TOOLTIP_GAP, TOOLTIP_TOP } from "#src/charts/motion.js";
	import { labelTicks, TICK_DROP } from "#src/charts/label-ticks.js";
	import { valueTick } from "#src/charts/primitives/chart-utils.js";
	import { readoutTable, tooltipRows, type ChartDetail } from "#src/charts/readout.js";
	import Reveal from "#src/charts/reveal.svelte";
	import { ticksForWidth } from "#src/charts/smoothing.js";
	import TailClip from "#src/charts/tail-clip.svelte";
	import { pointerMode } from "#src/charts/plot-x.js";
	import { numeric, sinks } from "#src/charts/stack.js";
	import { fitAxis, labelAtEnd } from "#src/charts/value-axis.js";
	import ZeroLine from "#src/charts/zero-line.svelte";

	// =========================
	// TYPES
	// =========================
	type Series = LineSeries<keyof TData & string>;

	interface Props {
		data: TData[];
		xKey: keyof TData & string;
		yKey?: keyof TData & string;
		series?: Series[];
		color?: string;
		/** Body height in px, or "fill" to grow to the parent's height. The parent needs one: a
		 * `height`, or a flex column with a `min-height`. */
		height?: number | "fill";
		smooth?: boolean;
		/** Joins each line across its missing values, in place of a break. The tooltip still says what's missing. */
		joinGaps?: boolean;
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
		/** The gradient under each line. Turn it off when several lines cross. A series' own `area` wins. */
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
		/** Where the value axis ends, like 1 for a share. A value over it runs off the top. */
		yMax?: number;
		/** The value axis's own labels and grid lines, like `[0, 0.5, 1]` for a share. The axis always reaches them. */
		yTicks?: number[];
		formatValue?: (v: number) => string;
		formatX?: (v: unknown) => string;
		/** X axis tick label. Return "" to skip a tick. Defaults to formatX. */
		formatTick?: (v: unknown) => string;
		/** The most labels on the x axis. Left out, every label that fits is drawn. */
		xTicks?: number;
		/** A dashed line at a target, budget or limit. The value axis always reaches it. */
		reference?: ChartReference;
		/** An upright dashed line at an x value, like today. Outside the data it isn't drawn. */
		xReference?: ChartXReference;
		/**
		 * The headline while no point is hovered, like a period total. Defaults to the last point.
		 * `values`, keyed by series, shows one figure per series side by side in its colour, so it also reads as the legend.
		 */
		resting?: ChartResting<keyof TData & string>;
		/** The figures above the plot. Turn them off where the numbers are already on the page. */
		showFigure?: boolean;
		/** A dot and a name per series above the plot, for when the figures don't name them. */
		showLegend?: boolean;
		/** Drawn beside a series' name in the legend, like its logo. */
		legendIcon?: Snippet<[Series]>;
		/** Extra tooltip rows under the values, for a second measure of the same row. */
		details?: (d: TData) => ChartDetail[];
		/** Adds the series up in a last tooltip row. A lone series has none. */
		showTotal?: boolean;
		/** `false` drops a series with no value at that x from the tooltip, in place of "No data". */
		showMissing?: boolean;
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
		joinGaps = false,
		edgeFade = true,
		backdrop,
		reveal,
		area = true,
		showMarkers = false,
		dashFromIndex,
		dashArray = "5 4",
		softMax = false,
		yMin,
		yMax,
		yTicks,
		formatValue = (v) => v.toLocaleString(),
		formatX = (v) => String(v),
		formatTick,
		xTicks,
		reference,
		xReference,
		resting,
		showFigure = true,
		showLegend = false,
		legendIcon,
		details,
		showTotal = false,
		showMissing = true,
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
	/** The legend row under the pointer: its line stays, the others step back. */
	let pointedAt = $state<number | null>(null);
	let context = $state<ChartState<TData>>();

	// ========================= FUNCTIONS ========================= WHY: called from the tooltip header's value expression so it re-runs on every active-point change; an unread {@const} side effect only evaluates once.

	// The microtask defers the state write out of template evaluation.
	function trackActive(d: TData): string {
		queueMicrotask(() => {
			active = d;
		});
		return formatX(d[xKey]);
	}

	/** Another series is pointed at in the legend. */
	function stepsBack(i: number): boolean {
		return pointedAt !== null && pointedAt !== i;
	}

	/** The rows a joined line runs through. Left out, a line takes the chart's and stops at a gap. */
	function joined(key: keyof TData & string): TData[] | undefined {
		return joinGaps ? data.filter((d) => numeric(d[key]) !== null) : undefined;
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
	const grows = $derived(height === "fill");
	const series = $derived(nameSeries<Series>(seriesInput, yKey ? { key: yKey, color } : undefined));
	const levels = $derived([
		reference?.value ?? 0,
		...data.flatMap((d) => series.map((s) => Number(d[s.key] ?? 0))),
	]);
	const axis = $derived(
		fitAxis(levels, { yMin, yMax, yTicks, softMax, target: reference?.value }),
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
	const tickLabel = $derived(formatTick ?? formatX);
	const readout = $derived({
		series,
		totalOf: showTotal && series.length > 1 ? series.map((s) => s.key) : [],
		details,
		showMissing,
		format: formatValue,
		words,
	});
	const table = $derived(readoutTable(data, (d) => formatX(d[xKey]), readout, xLabel ?? xKey));
</script>

<!-- =========================== -->
<!-- LINE CHART -->
<!-- =========================== -->
<!-- WHY: leaving only resets the hover readout; the keyboard path is ChartPlot's. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class={["hr-line-chart", { "hr-chart-fill": grows }, className]}
	onpointerleave={(e) => {
		if (e.pointerType !== "touch") active = null;
	}}
>
	<ChartHead
		{series}
		row={display}
		hovered={active !== null}
		{resting}
		eyebrow={display ? formatX(display[xKey]) : ""}
		format={formatValue}
		{words}
		{showFigure}
		{showLegend}
		{legendIcon}
		bind:pointedAt
	/>

	{#snippet strokes(s: (typeof series)[number])}
		{const rows = $derived(joined(s.key))}
		<!-- WHY clips and not two shorter lines: a curve through fewer points bends differently, and the fill leaves it. -->
		<g clip-path={tailFrom ? `url(#${uid}-solid)` : undefined}>
			<Spline
				data={rows}
				y={s.key}
				{curve}
				style="stroke: {s.color}; fill: none"
				stroke-width="2"
				stroke-linecap={s.dashed ? undefined : "round"}
				stroke-dasharray={s.dashed ? SERIES_DASH : undefined}
			/>
		</g>
		{#if tailFrom}
			<g clip-path="url(#{uid}-tail)">
				<Spline
					data={rows}
					y={s.key}
					{curve}
					style="stroke: {s.color}; fill: none"
					stroke-width="2"
					stroke-dasharray={dashArray}
				/>
			</g>
		{/if}
	{/snippet}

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
			{#key several}
				<Chart
					{data}
					x={xKey}
					y={series[0]?.key}
					yDomain={axis.domain}
					yNice={axis.nice}
					padding={{ left: 48, bottom: 28, top: xReference ? 24 : 8, right: 12 }}
					tooltipContext={{ mode: pointerMode(data[0]?.[xKey]) }}
					motion={several ? DOMAIN_MOTION : undefined}
					bind:context
				>
					<Svg aria-hidden="true">
						<Axis placement="left" format={(v) => tick(Number(v))} ticks={axis.ticks} />
						<Axis
							placement="bottom"
							tickLength={TICK_DROP}
							format={(v) => tickLabel(v)}
							ticks={xTicks === undefined ? labelTicks(tickLabel) : ticksForWidth(xTicks)}
						/>
						{#if backdrop}
							<Backdrop pattern={backdrop} />
						{:else}
							<g class="hr-line-grid">
								<Axis placement="left" grid rule={false} ticks={axis.ticks} format={() => ""} />
							</g>
						{/if}
						<ZeroLine />
						{#if xReference}
							<ReferenceLine
								reference={{ ...xReference, color: xReference.color ?? "var(--chart-label)" }}
								upright
							/>
						{/if}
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
									<g class={["hr-hover-dim", { "hr-hover-dimmed": stepsBack(i) }]}>
										{#if s.area ?? area}
											{const under = $derived(sinks(data, s.key))}
											<LinearGradient id="{uid}-{i}" vertical>
												{#snippet stopsContent()}
													<stop
														offset="0%"
														stop-color={s.color}
														stop-opacity={under ? 0.01 : 0.22}
													/>
													<stop
														offset="100%"
														stop-color={s.color}
														stop-opacity={under ? 0.22 : 0.01}
													/>
												{/snippet}
											</LinearGradient>
											<Area
												data={joined(s.key)}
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
											<LoneDots data={joined(s.key) ?? data} y={s.key} color={s.color} />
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
									</g>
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
								{#each tooltipRows(d as TData, readout) as row, i (i)}
									<Tooltip.Item label={row.label} value={row.value} color={row.color} />
								{/each}
							</Tooltip.List>
						{/snippet}
					</Tooltip.Root>
				</Chart>
			{/key}
		{/if}
	</ChartPlot>
</div>
