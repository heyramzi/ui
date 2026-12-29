<script lang="ts" generics="TData extends Record<string, unknown>">
	// =========================
	// IMPORTS
	// =========================
	import "#src/charts/chart-tokens.css";
	import "#src/charts/area-chart.css";
	import {
		Area,
		Axis,
		Chart,
		LinearGradient,
		Spline,
		Svg,
		Tooltip,
		type ChartState,
	} from "layerchart";
	import { curveMonotoneX } from "d3-shape";
	import AreaDither from "#src/charts/area-dither.svelte";
	import AxisPill from "#src/charts/axis-pill.svelte";
	import Backdrop from "#src/charts/backdrop.svelte";
	import { chartTable } from "#src/charts/chart-a11y.js";
	import ChartPlot from "#src/charts/chart-plot.svelte";
	import { TICK_DROP } from "#src/charts/label-ticks.js";
	import { chartLabels, type ChartLabels } from "#src/charts/labels.js";
	import Crosshair from "#src/charts/crosshair.svelte";
	import EdgeFade from "#src/charts/edge-fade.svelte";
	import { resolveEdgeFade } from "#src/charts/edge-fade.js";
	import Figure from "#src/charts/figure.svelte";
	import { FILL_TILES, FILL_TINT, type ChartBackdrop, type ChartFill } from "#src/charts/fills.js";
	import HoverDots from "#src/charts/hover-dots.svelte";
	import HoverFocus from "#src/charts/hover-focus.svelte";
	import { dualAxis } from "#src/charts/dual-axis.js";
	import LoneDots from "#src/charts/lone-dots.svelte";
	import { DOMAIN_MOTION, TOOLTIP_GAP, TOOLTIP_TOP } from "#src/charts/motion.js";
	import PatternTile from "#src/charts/pattern-tile.svelte";
	import { valueTick } from "#src/charts/primitives/chart-utils.js";
	import Reveal from "#src/charts/reveal.svelte";
	import ReferenceLine, { type ChartReference } from "#src/charts/reference-line.svelte";
	import { smoothSeries, ticksForWidth, type Smoothing } from "#src/charts/smoothing.js";
	import { pointerMode } from "#src/charts/plot-x.js";
	import { sinks, stackSeries } from "#src/charts/stack.js";
	import { labelAtEnd, valueAxis } from "#src/charts/value-axis.js";
	import ZeroLine from "#src/charts/zero-line.svelte";

	// =========================
	// TYPES
	// =========================
	type Series = {
		key: keyof TData & string;
		label?: string;
		color?: string;
		/**
		 * `"right"` plots the series on a second value axis with its own scale, for a measure in a
		 * different unit or about 10x larger than the rest. It draws as a line, without the fill.
		 */
		axis?: "left" | "right";
	};

	interface Props {
		data: TData[];
		xKey: keyof TData & string;
		yKey?: keyof TData & string;
		series?: Series[];
		color?: string;
		height?: number;
		/**
		 * Sits each left-axis series on the one before it, so the top edge is their sum. Negative values
		 * pile down from zero. The tooltip and the figures keep each series' own value.
		 */
		stacked?: boolean;
		smooth?: boolean;
		/**
		 * Softens the left and right ends of the filled area instead of cutting them off at the plot edge.
		 */

		/*
		 * `true` fades 8% of the width per side, a number sets the fraction (0-0.45), `false` keeps the hard edges.
		 */
		edgeFade?: boolean | number;
		/** Fills with a dither or a pattern in the series colour, in place of the gradient. */
		fill?: ChartFill;
		/** A faded pattern behind the series, in place of the grid lines. */
		backdrop?: ChartBackdrop;
		/** `"light"` runs a glow in the series colours along the edge of the entrance. */
		reveal?: "light";
		formatValue?: (v: number) => string;
		formatX?: (v: unknown) => string;
		xTicks?: number;
		/** A target drawn across the plot, like the deal a cost runs up to. */
		reference?: ChartReference;
		/**
		 * The headline while no point is hovered, like a period total. Defaults to the last point.
		 * `values`, keyed by series, shows one figure per series side by side in its colour, so it also reads as the legend.
		 */
		resting?: {
			value?: number;
			values?: Partial<Record<keyof TData & string, number>>;
			label: string;
		};
		/** Smooths the drawn line by the window shown; the resting figure stays the caller's total. */
		smoothing?: Smoothing;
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
		data: input,
		xKey,
		yKey,
		series: seriesInput,
		color = "var(--chart-series-1)",
		height = 240,
		stacked = false,
		smooth = true,
		edgeFade = true,
		fill,
		backdrop,
		reveal,
		formatValue = (v) => v.toLocaleString(),
		formatX = (v) => String(v),
		xTicks = 6,
		reference,
		resting,
		smoothing,
		label = "Area chart",
		xLabel,
		labels,
		class: className,
	}: Props = $props();

	// =========================
	// STATE
	// =========================
	const propsId = $props.id();
	const uid = `hr-area-${propsId}`;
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

	/** What a drawn point is: a day, the week it opens, or the end of a 7 or 28-day average. */
	function pointLabel(d: TData): string {
		const x = formatX(d[xKey]);
		if (mode === "weekly") return words.weekOf(x);
		return mode === "rolling" ? words.averageTo(x, smoothed.window) : x;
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
		context?.tooltip.show({ data: plotData[i] });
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
					axis: s.axis === "right" ? ("right" as const) : ("left" as const),
				}))
			: yKey
				? [{ key: yKey, label: yKey, color, axis: "left" as const }]
				: [],
	);
	const leftSeries = $derived(series.filter((s) => s.axis === "left"));
	const rightSeries = $derived(series.filter((s) => s.axis === "right"));
	const smoothed = $derived(
		smoothing
			? smoothSeries(
					input,
					xKey,
					series.map((s) => s.key),
					smoothing,
				)
			: { points: input, mode: "raw" as const, window: 1 },
	);
	const data = $derived(smoothed.points);
	const mode = $derived(smoothed.mode);
	// The series label in the readout, unless the point is an average of the days before it.
	const averageLabel = $derived(mode === "rolling" ? words.average(smoothed.window) : null);
	const stack = $derived(
		stacked
			? stackSeries(
					data,
					leftSeries.map((s) => s.key),
				)
			: null,
	);
	const levels = $derived(
		stack
			? [stack.low, stack.high]
			: data.flatMap((d) => leftSeries.map((s) => Number(d[s.key] ?? 0))),
	);
	// A target past every point would sit off the plot.
	const yMax = $derived(Math.max(0, reference?.value ?? 0, ...levels));
	const yMin = $derived(Math.min(0, reference?.value ?? 0, ...levels));
	// A right-axis series lives on the chart's one y scale, rescaled so its domain fills the same
	// height; the right axis labels that height in the series' own unit.
	const axes = $derived.by(() => {
		if (rightSeries.length === 0) return null;
		const right = data.flatMap((d) => rightSeries.map((s) => Number(d[s.key] ?? 0)));
		return dualAxis(yMax, Math.max(0, ...right), {
			leftMin: yMin,
			rightMin: Math.min(0, ...right),
		});
	});
	const axis = $derived(
		axes
			? { domain: [axes.left.min, axes.left.max], nice: false, ticks: axes.left.ticks }
			: valueAxis(yMin, yMax),
	);
	/** The key a series' line is drawn from: its own values, or where they land on the plot. */
	const plotKey = (s: { key: string; axis: "left" | "right" }) =>
		s.axis === "right" ? `__hr_right_${s.key}` : stack ? `__hr_top_${s.key}` : s.key;
	/** The key an area stands on. */
	const baseKey = (key: string) => `__hr_base_${key}`;
	const zero = () => 0;
	const ends = (d: TData) => leftSeries.map((s) => Number(d[plotKey(s)] ?? 0));
	const plotData = $derived.by((): TData[] => {
		if (!axes && !stack) return data;
		const factor = axes ? axes.left.max / axes.right.max : 1;
		return data.map((d, i) => {
			const row: Record<string, unknown> = { ...d };
			// A gap stays a gap: null times a factor would draw a 0.
			for (const s of rightSeries)
				row[plotKey(s)] = d[s.key] == null ? null : Number(d[s.key]) * factor;
			for (const [key, band] of Object.entries(stack?.rows[i] ?? {})) {
				row[`__hr_top_${key}`] = band?.to ?? null;
				row[baseKey(key)] = band?.from ?? null;
			}
			return row as TData;
		});
	});
	// An axis takes its series' colour only when one series owns it; with two on a side the colour would name one of them.
	const leftTone = $derived(axes && leftSeries.length === 1 ? leftSeries[0].color : undefined);
	const rightTone = $derived(rightSeries.length === 1 ? rightSeries[0].color : undefined);
	const curve = $derived(smooth ? curveMonotoneX : undefined);
	const fade = $derived(resolveEdgeFade(edgeFade));
	const fadeMask = $derived(fade > 0 ? `url(#${uid}-fade)` : undefined);
	const fallback = $derived(data.length > 0 ? data[data.length - 1] : null);
	const display = $derived(active ?? fallback);

	const tick = $derived(valueTick(formatValue, axis.domain));
	// WHY: layerchart's domain tween skips a text axis with one name on it, and the point lands on NaN.
	const several = $derived(data.length > 1);
	const figureRows = $derived(
		display
			? series.map((s) => ({
					value: display[s.key] == null ? "—" : Number(display[s.key]),
					label: averageLabel ?? s.label,
					color: s.color,
				}))
			: null,
	);
	const table = $derived(
		chartTable(
			data,
			pointLabel,
			series.map((s) => ({ label: averageLabel ?? s.label, value: (d: TData) => d[s.key] })),
			formatValue,
			{ xLabel: xLabel ?? xKey, labels: words },
		),
	);
</script>

<!-- =========================== -->
<!-- AREA CHART -->
<!-- =========================== -->
<!-- WHY: leaving only resets the hover readout; the keyboard path is ChartPlot's. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class="hr-area-chart {className ?? ''}"
	onpointerleave={(e) => {
		if (e.pointerType !== "touch") active = null;
	}}
>
	{#if resting?.values && !active}
		<Figure
			series={series
				.filter((s) => resting.values?.[s.key] != null)
				.map((s) => ({ value: Number(resting.values?.[s.key]), label: s.label, color: s.color }))}
			eyebrow={resting.label}
			format={formatValue}
			size="md"
		/>
	{:else if resting && resting.value != null && !active && series[0]}
		<Figure
			series={[{ value: resting.value, label: series[0].label, color: series[0].color }]}
			eyebrow={resting.label}
			format={formatValue}
			size="md"
		/>
	{:else if display && series.every((s) => display[s.key] == null)}
		<Figure value={words.noData} eyebrow={pointLabel(display)} size="md" />
	{:else if figureRows && display}
		<Figure series={figureRows} eyebrow={pointLabel(display)} format={formatValue} size="md" />
	{:else}
		<Figure value="—" eyebrow={words.latest} size="md" />
	{/if}

	<ChartPlot class="hr-chart-body" height="{height}px" {label} {table} onStep={step}>
		{#if data.length === 0}
			<div class="empty"><p>{words.noData}</p></div>
		{:else}
			{#key several}
				<Chart
					data={plotData}
					x={xKey}
					y={series[0] ? plotKey(series[0]) : undefined}
					yDomain={axis.domain}
					yNice={axis.nice}
					padding={{ left: 48, bottom: 28, top: 8, right: axes ? 48 : 12 }}
					tooltipContext={{ mode: pointerMode(data[0]?.[xKey]) }}
					motion={several ? DOMAIN_MOTION : undefined}
					bind:context
				>
					<Svg aria-hidden="true">
						<g class="hr-axis-tone" style:--hr-axis-tone={leftTone}>
							<Axis placement="left" format={(v) => tick(Number(v))} ticks={axis.ticks} />
						</g>
						{#if axes}
							<g class="hr-axis-tone" style:--hr-axis-tone={rightTone}>
								<Axis
									placement="right"
									domain={[axes.right.min, axes.right.max]}
									format={(v) => tick(Number(v))}
									ticks={axes.right.ticks}
								/>
							</g>
						{/if}
						<Axis
							placement="bottom"
							tickLength={TICK_DROP}
							format={(v) => formatX(v)}
							ticks={ticksForWidth(xTicks)}
						/>
						{#if backdrop}
							<Backdrop pattern={backdrop} />
						{:else}
							<g class="hr-area-grid">
								<Axis placement="left" grid rule={false} ticks={axis.ticks} format={() => ""} />
							</g>
						{/if}
						<ZeroLine />
						{#if fade > 0}
							<EdgeFade id="{uid}-fade" amount={fade} />
						{/if}
						<Crosshair id="{uid}-cross" />
						{#if reference}
							<ReferenceLine
								{reference}
								atEnd={labelAtEnd(
									reference.value,
									ends(plotData[0]),
									ends(plotData[plotData.length - 1]),
								)}
							/>
						{/if}
						<HoverFocus>
							<Reveal effect={reveal}>
								{#each series as s, i (s.key)}
									{#if !fill}
										{const under = $derived(sinks(data, s.key))}
										<LinearGradient id="{uid}-{i}" vertical>
											{#snippet stopsContent()}
												<stop offset="0%" stop-color={s.color} stop-opacity={under ? 0.04 : 0.45} />
												<stop
													offset="100%"
													stop-color={s.color}
													stop-opacity={under ? 0.45 : 0.04}
												/>
											{/snippet}
										</LinearGradient>
									{:else if fill !== "dither"}
										<PatternTile
											id="{uid}-{i}"
											tile={FILL_TILES[fill]}
											color={s.color}
											tint={FILL_TINT}
										/>
									{/if}
									<!-- WHY `y1` and not `y`: layerchart's Area has no `y` prop, so every
								     series drew the first series' shape and the gradients stacked on
								     one path. See `Area.shared.svelte.js`. -->
									{#if s.axis === "left" && fill === "dither"}
										<AreaDither
											id="{uid}-{i}"
											y={plotKey(s)}
											base={stack ? baseKey(s.key) : undefined}
											color={s.color}
											{curve}
											mask={fadeMask}
										/>
									{:else if s.axis === "left"}
										<Area
											y0={stack ? baseKey(s.key) : zero}
											y1={plotKey(s)}
											{curve}
											fill="url(#{uid}-{i})"
											mask={fadeMask}
										/>
									{/if}
									<Spline
										y={plotKey(s)}
										{curve}
										style="stroke: {s.color}; fill: none"
										stroke-width="2"
									/>
									<LoneDots data={plotData} y={plotKey(s)} color={s.color} />
								{/each}
							</Reveal>
							{#snippet segment()}
								{#each series as s (s.key)}
									<Spline
										y={plotKey(s)}
										{curve}
										style="stroke: {s.color}; fill: none"
										stroke-width="2"
									/>
								{/each}
							{/snippet}
						</HoverFocus>
						<HoverDots
							cross="{uid}-cross"
							series={series.map((s) => ({ key: plotKey(s), color: s.color }))}
						/>
						<AxisPill format={formatX} />
					</Svg>
					<Tooltip.Root x="data" y={TOOLTIP_TOP} xOffset={TOOLTIP_GAP}>
						{#snippet children({ data: d })}
							<Tooltip.Header value={trackActive(d as TData)} />
							<Tooltip.List>
								{#each series as s (s.key)}
									<Tooltip.Item
										label={averageLabel ?? s.label}
										value={shown(d[s.key])}
										color={s.color}
									/>
								{/each}
							</Tooltip.List>
						{/snippet}
					</Tooltip.Root>
				</Chart>
			{/key}
		{/if}
	</ChartPlot>
</div>
