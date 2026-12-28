<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import "#src/charts/chart-tokens.css";
	import "#src/charts/waterfall-chart.css";
	import { scaleBand, type ScaleBand } from "d3-scale";
	import { Axis, Chart, Svg, Tooltip, type ChartState } from "layerchart";
	import BarDither from "#src/charts/bar-dither.svelte";
	import { chartTable } from "#src/charts/chart-a11y.js";
	import ChartPlot from "#src/charts/chart-plot.svelte";
	import { FILL_TILES, FILL_TINT, type ChartFill } from "#src/charts/fills.js";
	import PatternTile from "#src/charts/pattern-tile.svelte";
	import Figure from "#src/charts/figure.svelte";
	import { chartLabels, type ChartLabels } from "#src/charts/labels.js";
	import { TOOLTIP_GAP, TOOLTIP_TOP } from "#src/charts/motion.js";
	import { valueTick } from "#src/charts/primitives/chart-utils.js";
	import {
		waterfallJoins,
		waterfallRows,
		waterfallScale,
		type WaterfallKind,
		type WaterfallRow,
		type WaterfallStep,
	} from "#src/charts/waterfall.js";
	import ZeroLine from "#src/charts/zero-line.svelte";

	// =========================
	// TYPES
	// =========================
	interface Props {
		/** The changes in order. A `total` row stands on zero: with a value it sets the
		 * running total, without one it shows the total so far. */
		data: WaterfallStep[];
		/** The totals' fill. Ups take `--success` and downs `--destructive`. */
		color?: string;
		/** Fills with a dither or a pattern in each bar's colour, in place of the solid colour. */
		fill?: ChartFill;
		/** Body height in px, or "fill" to grow to the parent's height (parent must
		 * be a flex column that gives the chart a determinate height). Default 240. */
		height?: number | "fill";
		formatValue?: (v: number) => string;
		/** The chart's accessible name and the hidden data table's caption. */
		label?: string;
		/** Column header for the bars in the hidden table. */
		xLabel?: string;
		/** Column header for the changes in the hidden table, and the tooltip's label. */
		yLabel?: string;
		/** The same, for the running total. */
		totalLabel?: string;
		/** Show the value/label figure above the chart. */
		showFigure?: boolean;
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
		height = 240,
		formatValue = (v) => v.toLocaleString(),
		label,
		xLabel = "Step",
		yLabel = "Change",
		totalLabel = "Running total",
		showFigure = true,
		labels,
		class: className,
	}: Props = $props();

	// =========================
	// STATE
	// =========================
	const propsId = $props.id();
	const uid = `hr-waterfall-${propsId}`;
	let context = $state<ChartState<WaterfallRow, ScaleBand<string>>>();
	let width = $state(0);

	// =========================
	// FUNCTIONS
	// =========================
	const LEFT = 48;
	const RIGHT = 12;
	/** An axis label's average glyph at 11px. */
	const GLYPH = 6;

	function step(i: number | null) {
		if (i === null) context?.tooltip.hide();
		else context?.tooltip.show({ data: rows[i] });
	}

	/** What paints a bar. A dither has a tile per bar, the patterns share one per kind. */
	function paint(d: WaterfallRow): string {
		if (!fill || d.start === d.end) return fills[d.kind];
		return `url(#${uid}-${fill === "dither" ? d.i : d.kind})`;
	}

	function signed(v: number): string {
		return v > 0 ? `+${formatValue(v)}` : formatValue(v);
	}

	// =========================
	// DERIVED
	// =========================
	const words = $derived(chartLabels(labels));
	const rows = $derived(waterfallRows(data));
	const scale = $derived(waterfallScale(rows));
	const grows = $derived(height === "fill");
	const active = $derived(context?.tooltip.data ?? null);
	const shown = $derived(active ?? rows.at(-1));
	const fills: Record<WaterfallKind, string> = $derived({
		up: "var(--success)",
		down: "var(--destructive)",
		total: color,
	});
	// Names too long for their band lean, and take the height the lean needs.
	const longest = $derived(Math.max(0, ...rows.map((d) => d.label.length)) * GLYPH);
	const leaning = $derived(width > 0 && longest + 4 > (width - LEFT - RIGHT) / rows.length);
	const bottom = $derived(leaning ? Math.ceil(longest * Math.SQRT1_2) + 20 : 28);

	const tick = $derived(valueTick(formatValue, scale.domain));
	const table = $derived(
		chartTable(
			rows,
			(d) => d.label,
			[
				{ label: yLabel, value: (d) => d.change, format: signed },
				{ label: totalLabel, value: (d) => d.end },
			],
			formatValue,
			{ xLabel, labels: words, empty: words.noChange },
		),
	);
</script>

{#snippet bar(d: WaterfallRow, ctx: ChartState<WaterfallRow, ScaleBand<string>>)}
	{const top = $derived(ctx.yScale(Math.max(d.start, d.end)))}
	{const foot = $derived(ctx.yScale(Math.min(d.start, d.end)))}
	<rect
		class={["hr-waterfall-bar", d.kind, { rising: d.end >= d.start }]}
		style:--hr-waterfall-i={d.i}
		style:fill={paint(d)}
		x={ctx.xGet(d)}
		y={top}
		width={ctx.xScale.bandwidth?.() ?? 0}
		height={Math.max(2, foot - top)}
	/>
{/snippet}

<!-- =========================== -->
<!-- WATERFALL CHART -->
<!-- =========================== -->
<div
	class={["hr-waterfall-chart", className, { "hr-waterfall-fill": grows }]}
	bind:clientWidth={width}
>
	{#if showFigure && shown}
		<Figure
			value={active?.change ?? shown.end}
			color="var(--chart-series-1)"
			eyebrow={shown.label}
			format={active?.change == null ? formatValue : signed}
			size="md"
		/>
	{/if}

	<ChartPlot
		class="hr-chart-body"
		height={grows ? null : `${height}px`}
		label={label ?? "Waterfall chart"}
		{table}
		onStep={step}
	>
		{#if rows.length === 0}
			<div class="empty"><p>{words.noData}</p></div>
		{:else}
			<Chart
				data={rows}
				x="i"
				y="end"
				xScale={scaleBand().padding(0.3)}
				yDomain={scale.domain}
				padding={{ left: LEFT, bottom, top: 8, right: RIGHT }}
				tooltipContext={{ mode: "band" }}
				bind:context
			>
				{#snippet children({ context: ctx })}
					<Svg aria-hidden="true">
						<Axis placement="left" format={(v) => tick(Number(v))} ticks={scale.ticks} />
						<Axis
							placement="bottom"
							format={(v) => rows[Number(v)].label}
							tickLabelProps={leaning ? { rotate: -45, textAnchor: "end" } : undefined}
						/>
						<g class="hr-waterfall-grid">
							<Axis placement="left" grid rule={false} ticks={scale.ticks} format={() => ""} />
						</g>
						<ZeroLine />
						{#if fill === "dither"}
							{#each rows as d (d.i)}
								<BarDither
									id="{uid}-{d.i}"
									color={fills[d.kind]}
									span={[d.start, d.end]}
									horizontal={false}
								/>
							{/each}
						{:else if fill}
							{#each Object.entries(fills) as [kind, tone] (kind)}
								<PatternTile
									id="{uid}-{kind}"
									tile={FILL_TILES[fill]}
									color={tone}
									tint={FILL_TINT}
								/>
							{/each}
						{/if}
						<g class={["hr-waterfall-marks", { dimmed: active !== null }]}>
							{#each rows as d (d.i)}
								{#if waterfallJoins(rows, d.i)}
									<line
										class="hr-waterfall-join"
										x1={ctx.xGet(d) + (ctx.xScale.bandwidth?.() ?? 0)}
										x2={ctx.xGet(rows[d.i + 1])}
										y1={ctx.yScale(d.end)}
										y2={ctx.yScale(d.end)}
									/>
								{/if}
								{@render bar(d, ctx)}
							{/each}
						</g>
						<!-- WHY: a full-strength copy over the dimmed bars, the way BarChart shows its active bar. -->
						{#if active}
							<g class="hr-waterfall-active">{@render bar(active, ctx)}</g>
						{/if}
					</Svg>
					<Tooltip.Root x="data" y={TOOLTIP_TOP} xOffset={TOOLTIP_GAP}>
						{#snippet children({ data: d }: { data: WaterfallRow })}
							<Tooltip.Header value={d.label} />
							<Tooltip.List>
								{#if d.change !== null}
									<Tooltip.Item label={yLabel} value={signed(d.change)} color={fills[d.kind]} />
									<Tooltip.Item label={totalLabel} value={formatValue(d.end)} />
								{:else}
									<Tooltip.Item label={totalLabel} value={formatValue(d.end)} {color} />
								{/if}
							</Tooltip.List>
						{/snippet}
					</Tooltip.Root>
				{/snippet}
			</Chart>
		{/if}
	</ChartPlot>
</div>
