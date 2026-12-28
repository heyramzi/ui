<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import "#src/charts/chart-tokens.css";
	import "#src/charts/heatmap-chart.css";
	import { scaleBand, type ScaleBand } from "d3-scale";
	import { Chart, Svg, Tooltip, type ChartState } from "layerchart";
	import { onMount } from "svelte";
	import { chartTable } from "#src/charts/chart-a11y.js";
	import ChartPlot from "#src/charts/chart-plot.svelte";
	import Figure from "#src/charts/figure.svelte";
	import {
		calendarHeatmap,
		gridHeatmap,
		HEAT_LEVELS,
		type HeatCell,
		type HeatmapCell,
		type HeatmapDay,
	} from "#src/charts/heatmap.js";
	import { chartLabels, type ChartLabels } from "#src/charts/labels.js";
	import { TOOLTIP_GAP } from "#src/charts/motion.js";
	import Reveal from "#src/charts/reveal.svelte";

	// =========================
	// TYPES
	// =========================
	interface Props {
		/** Rows with a `date` draw a calendar, weeks across and weekdays down. Rows with an
		 * `x` and a `y` draw a grid, in the order the data names them. */
		data: HeatmapDay[] | HeatmapCell[];
		/** The darkest shade. The lighter ones are mixed from it. */
		color?: string;
		/** Body height in px, or "fill" to grow to the parent's height (parent must
		 * be a flex column that gives the chart a determinate height). A calendar's cells
		 * are square, so there it is the most it takes. Default 240. */
		height?: number | "fill";
		/** The calendar's first weekday: 0 for Sunday, 1 for Monday. */
		weekStart?: 0 | 1;
		/** Language of the calendar's days and months. */
		locale?: string;
		formatValue?: (v: number) => string;
		/** The chart's accessible name and the hidden data table's caption. */
		label?: string;
		/** Column header for the cells in the hidden table. */
		xLabel?: string;
		/** Column header for the values in the hidden table, and the tooltip's label. */
		yLabel?: string;
		/** Show the value/label figure above the chart. */
		showFigure?: boolean;
		/** Show the shades from less to more under the chart. */
		showLegend?: boolean;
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
		height = 240,
		weekStart = 1,
		locale = "en",
		formatValue = (v) => v.toLocaleString(),
		label,
		xLabel,
		yLabel = "Value",
		showFigure = true,
		showLegend = true,
		labels,
		class: className,
	}: Props = $props();

	// =========================
	// STATE
	// =========================
	let context = $state<ChartState<HeatCell, ScaleBand<string>, ScaleBand<string>>>();
	let scroller = $state<HTMLDivElement>();

	// =========================
	// FUNCTIONS
	// =========================
	const GAP = 3;
	/** Room for the names over a calendar or under a grid. */
	const NAMES = 20;
	/** The first shade's share of `color`, in percent. Under this a near-black one passes for the grey of zero. */
	const LIGHTEST = 37;
	/** A name's average glyph at 11px. */
	const GLYPH = 6.5;

	function isCalendar(rows: Props["data"]): rows is HeatmapDay[] {
		return rows.length > 0 && "date" in rows[0];
	}

	function step(i: number | null) {
		if (i === null) {
			context?.tooltip.hide();
			return;
		}
		const cell = map.cells[i];
		reveal(cell);
		context?.tooltip.show({ data: cell });
	}

	/** Scrolls a phone's calendar to the week the keys landed on. */
	function reveal(cell: HeatCell) {
		if (!scroller || scroller.scrollWidth <= scroller.clientWidth) return;
		const pitch = scroller.scrollWidth / map.cols;
		const left = cell.col * pitch;
		const max = left + pitch - scroller.clientWidth;
		scroller.scrollLeft = Math.min(left, Math.max(max, scroller.scrollLeft));
	}

	function shade(level: number | null): string | undefined {
		if (level === null) return undefined;
		if (level === 0) return "var(--hr-heat-zero)";
		const share = LIGHTEST + ((level - 1) / (HEAT_LEVELS - 1)) * (100 - LIGHTEST);
		return `color-mix(in oklab, ${color} ${share}%, transparent)`;
	}

	/** A grid's names thin out until they fit their columns. */
	function names(width: number) {
		if (calendar) return map.colLabels;
		const longest = Math.max(...map.colLabels.map((c) => c.text.length)) * GLYPH + 6;
		const every = Math.ceil(longest / (width / map.cols));
		return map.colLabels.filter((c) => c.col % every === 0);
	}

	// =========================
	// DERIVED
	// =========================
	const words = $derived(chartLabels(labels));
	const calendar = $derived(isCalendar(data));
	const map = $derived(
		isCalendar(data)
			? calendarHeatmap(data, weekStart, locale)
			: gridHeatmap(data as HeatmapCell[]),
	);
	const total = $derived(map.cells.reduce((sum, d) => sum + (d.value ?? 0), 0));
	const gaps = $derived(map.cells.some((d) => d.level === null));
	const fill = $derived(height === "fill");
	const active = $derived(context?.tooltip.data ?? null);
	const table = $derived(
		chartTable(map.cells, (d) => d.name, [{ label: yLabel, value: (d) => d.value }], formatValue, {
			xLabel: xLabel ?? (calendar ? "Day" : "Cell"),
			labels: words,
		}),
	);

	// =========================
	// LIFECYCLE
	// =========================
	// A calendar too wide for its box opens on its latest weeks.
	onMount(() => {
		if (scroller) scroller.scrollLeft = scroller.scrollWidth;
	});
</script>

{#snippet cell(d: HeatCell, w: number, h: number, extra?: string)}
	<rect
		class={["hr-heat-cell", extra, { blank: d.level === null }]}
		style:fill={extra ? undefined : shade(d.level)}
		style:rx="min(var(--radius-sm), {Math.min(w, h) / 4}px)"
		x={d.col * w + GAP / 2}
		y={d.row * h + GAP / 2}
		width={Math.max(0, w - GAP)}
		height={Math.max(0, h - GAP)}
	/>
{/snippet}

{#snippet swatch(level: number | null)}
	<span class={["hr-heat-swatch", { blank: level === null }]} style:background={shade(level)}
	></span>
{/snippet}

<!-- =========================== -->
<!-- HEATMAP CHART -->
<!-- =========================== -->
<div
	class={["hr-heatmap-chart", className, { calendar, "hr-heatmap-fill": fill }]}
	style:--hr-heat-cols={map.cols}
	style:--hr-heat-rows={map.rows}
	style:--hr-heat-names="{NAMES}px"
	style:--hr-heat-height={fill ? undefined : `${height}px`}
>
	{#if showFigure && map.cells.length > 0}
		<Figure
			value={active ? (active.value ?? words.noData) : total}
			color="var(--chart-series-1)"
			eyebrow={active?.name ?? words.total}
			format={formatValue}
			size="md"
		/>
	{/if}

	<ChartPlot
		class="hr-chart-body"
		label={label ?? (calendar ? "Calendar heatmap" : "Heatmap")}
		{table}
		stride={map.rows}
		onStep={step}
	>
		{#if map.cells.length === 0}
			<div class="empty"><p>{words.noData}</p></div>
		{:else}
			<div class="hr-heat-frame">
				<div class="hr-heat-rows" aria-hidden="true">
					{#each map.rowLabels as text, i (i)}
						<span>{text}</span>
					{/each}
				</div>
				<!-- WHY -1: Chrome makes a scroller a tab stop, and the plot around it is already one. -->
				<div class="hr-heat-scroller" bind:this={scroller} tabindex="-1">
					<div class="hr-heat-canvas">
						<Chart
							data={map.cells}
							x="col"
							y="row"
							xScale={scaleBand()}
							yScale={scaleBand()}
							xDomain={Array.from({ length: map.cols }, (_, i) => i)}
							yDomain={Array.from({ length: map.rows }, (_, i) => i)}
							padding={{ top: calendar ? NAMES : 0, bottom: calendar ? 0 : NAMES }}
							tooltipContext={{ mode: "band", touchEvents: calendar ? "auto" : "pan-y" }}
							bind:context
						>
							{#snippet children({ context: ctx })}
								{const w = $derived(ctx.width / map.cols)}
								{const h = $derived(ctx.height / map.rows)}
								<Svg aria-hidden="true">
									<Reveal>
										{#each map.cells as d (d.i)}
											{@render cell(d, w, h)}
										{/each}
									</Reveal>
									{#each names(ctx.width) as c (c.col)}
										<text
											class="hr-heat-name"
											x={calendar ? c.col * w + GAP / 2 : (c.col + 0.5) * w}
											y={calendar ? -8 : ctx.height + 15}
											text-anchor={calendar ? "start" : "middle"}
										>
											{c.text}
										</text>
									{/each}
									{#if active}
										{@render cell(active, w, h, "active")}
									{/if}
								</Svg>
								<Tooltip.Root x="data" y="data" xOffset={TOOLTIP_GAP} yOffset={TOOLTIP_GAP}>
									{#snippet children({ data: d }: { data: HeatCell })}
										<Tooltip.Header value={d.name} />
										<Tooltip.List>
											<Tooltip.Item
												label={yLabel}
												value={d.value === null ? words.noData : formatValue(d.value)}
												color={shade(d.level)}
											/>
										</Tooltip.List>
									{/snippet}
								</Tooltip.Root>
							{/snippet}
						</Chart>
					</div>
				</div>
				{#if showLegend}
					<div class="hr-heat-legend" aria-hidden="true">
						<span>{words.less}</span>
						{#each { length: HEAT_LEVELS + 1 }, level (level)}
							{@render swatch(level)}
						{/each}
						<span>{words.more}</span>
						{#if gaps}
							<span class="hr-heat-legend-gap">{@render swatch(null)} {words.noData}</span>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
	</ChartPlot>
</div>
