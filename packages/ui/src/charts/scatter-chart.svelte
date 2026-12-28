<script lang="ts" generics="TData extends Record<string, unknown>">
	// =========================
	// IMPORTS
	// =========================
	import "#src/charts/chart-tokens.css";
	import "#src/charts/scatter-chart.css";
	import { Axis, Chart, Svg, Tooltip, type ChartState } from "layerchart";
	import { chartTable } from "#src/charts/chart-a11y.js";
	import Backdrop from "#src/charts/backdrop.svelte";
	import type { ChartBackdrop } from "#src/charts/fills.js";
	import ChartPlot from "#src/charts/chart-plot.svelte";
	import { chartLabels, type ChartLabels } from "#src/charts/labels.js";
	import Legend from "#src/charts/legend.svelte";
	import { TOOLTIP_GAP } from "#src/charts/motion.js";
	import { valueTick } from "#src/charts/primitives/chart-utils.js";
	import {
		bubbleRadius,
		DOT,
		pointAxis,
		scatterRows,
		scatterStep,
		type ScatterRow,
	} from "#src/charts/scatter.js";
	import ZeroLine from "#src/charts/zero-line.svelte";

	// =========================
	// TYPES
	// =========================
	type Series = {
		/** The value in the `groupKey` column. */
		key: string;
		label?: string;
		color?: string;
	};
	type Row = ScatterRow<TData>;

	interface Props {
		/** One row per point. A row with no x or no y is left out. */
		data: TData[];
		xKey: keyof TData & string;
		yKey: keyof TData & string;
		/** Turns the points into bubbles whose area follows this value. */
		sizeKey?: keyof TData & string;
		/** What each point is called, in the tooltip and to a screen reader. */
		nameKey?: keyof TData & string;
		/** Colours the points by the text in this column. */
		groupKey?: keyof TData & string;
		/** The groups' order, names and colours. Defaults to every group, as the data names them. */
		series?: Series[];
		color?: string;
		/** Puts a faded pattern behind the plot, in place of the grid lines. */
		backdrop?: ChartBackdrop;
		/** Body height in px, or "fill" to grow to the parent's height (parent must
		 * be a flex column that gives the chart a determinate height). Default 300. */
		height?: number | "fill";
		formatX?: (v: number) => string;
		formatY?: (v: number) => string;
		formatSize?: (v: number) => string;
		/** The name of the x measure: its axis title, tooltip row and table column. Defaults to xKey. */
		xLabel?: string;
		/** The same, for y. */
		yLabel?: string;
		/** The same, for the size. */
		sizeLabel?: string;
		/** Column header for the points in the hidden table. */
		nameLabel?: string;
		/** Name the groups under the chart. */
		showLegend?: boolean;
		/** The chart's accessible name and the hidden data table's caption. */
		label?: string;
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
		sizeKey,
		nameKey,
		groupKey,
		series: seriesInput,
		color = "var(--chart-series-1)",
		backdrop,
		height = 300,
		formatX = (v) => v.toLocaleString(),
		formatY = (v) => v.toLocaleString(),
		formatSize = (v) => v.toLocaleString(),
		xLabel,
		yLabel,
		sizeLabel,
		nameLabel = "Name",
		showLegend = true,
		label = "Scatter chart",
		labels,
		class: className,
	}: Props = $props();

	// =========================
	// STATE
	// =========================
	let context = $state<ChartState<Row>>();
	let picked = $state<number | null>(null);

	// =========================
	// FUNCTIONS
	// =========================
	const PADDING = { left: 48, bottom: 46, top: 26, right: 20 };

	function step(i: number | null) {
		if (i === null) context?.tooltip.hide();
		else context?.tooltip.show({ data: rows[i] });
	}

	const radius = (d: Row) => (sizeKey ? bubbleRadius(d.size, biggest, widest) : DOT);
	const groupOf = (d: Row) => series.find((s) => s.key === d.group);
	const paint = (d: Row) => groupOf(d)?.color ?? color;

	/** A point's name with its group, since colour alone would leave the group unsaid. */
	function title(d: Row): string {
		const group = groupOf(d)?.label ?? d.group;
		return group ? `${d.name}, ${group}` : d.name;
	}

	// =========================
	// DERIVED
	// =========================
	const words = $derived(chartLabels(labels));
	const names = $derived({
		x: xLabel ?? xKey,
		y: yLabel ?? yKey,
		size: sizeLabel ?? sizeKey ?? "",
	});
	const wide = $derived(context?.width ?? 0);
	const tall = $derived(context?.height ?? 0);
	const widest = $derived(sizeKey ? Math.min(26, Math.max(10, Math.min(wide, tall) / 9)) : DOT);
	const rows = $derived(
		scatterRows(
			data,
			{ x: xKey, y: yKey, size: sizeKey, name: nameKey, group: groupKey },
			words.point,
		),
	);
	const biggest = $derived(Math.max(0, ...rows.map((d) => d.size ?? 0)));
	// Big ones first, so a small bubble is never under a large one.
	const painted = $derived([...rows].sort((a, b) => (b.size ?? 0) - (a.size ?? 0)));
	const series = $derived.by(() => {
		if (!groupKey) return [];
		const groups: Series[] =
			seriesInput ?? [...new Set(data.map((d) => String(d[groupKey])))].map((key) => ({ key }));
		return groups.map((s, i) => ({
			key: s.key,
			label: s.label ?? s.key,
			color: s.color ?? `var(--chart-series-${(i % 6) + 1})`,
		}));
	});
	const xAxis = $derived(
		pointAxis(
			rows.map((d) => d.x),
			wide,
			widest,
			Math.max(2, Math.min(8, Math.floor(wide / 72))),
		),
	);
	const yAxis = $derived(
		pointAxis(
			rows.map((d) => d.y),
			tall,
			widest,
			4,
		),
	);
	const fill = $derived(height === "fill");
	const active = $derived(context?.tooltip.data ?? null);

	const xTick = $derived(valueTick(formatX, xAxis.domain));
	const yTick = $derived(valueTick(formatY, yAxis.domain));
	const table = $derived(
		chartTable(
			rows,
			title,
			[
				{ label: names.x, value: (d) => d.x, format: formatX },
				{ label: names.y, value: (d) => d.y, format: formatY },
				...(sizeKey ? [{ label: names.size, value: (d: Row) => d.size, format: formatSize }] : []),
			],
			formatY,
			{ xLabel: nameLabel, labels: words },
		),
	);
</script>

<!-- =========================== -->
<!-- SCATTER CHART -->
<!-- =========================== -->
<div class={["hr-scatter-chart", className, { "hr-scatter-fill": fill }]}>
	<ChartPlot
		class="hr-chart-body"
		height={fill ? null : `${height}px`}
		{label}
		{table}
		move={(key, at) => scatterStep(rows, key, at)}
		onStep={step}
	>
		{#if rows.length === 0}
			<div class="empty"><p>{words.noData}</p></div>
		{:else}
			<Chart
				data={rows}
				x="x"
				y="y"
				xDomain={xAxis.domain}
				yDomain={yAxis.domain}
				padding={PADDING}
				tooltipContext={{ mode: "quadtree" }}
				bind:context
			>
				{#snippet children({ context: ctx })}
					<Svg aria-hidden="true">
						<Axis placement="left" format={(v) => yTick(Number(v))} ticks={yAxis.ticks} />
						<Axis placement="bottom" format={(v) => xTick(Number(v))} ticks={xAxis.ticks} />
						{#if backdrop}
							<Backdrop pattern={backdrop} />
						{:else}
							<Axis placement="left" grid rule={false} ticks={yAxis.ticks} format={() => ""} />
							<Axis placement="bottom" grid rule={false} ticks={xAxis.ticks} format={() => ""} />
						{/if}
						{#if rows.some((d) => d.y < 0)}<ZeroLine />{/if}
						{#if rows.some((d) => d.x < 0)}<ZeroLine horizontal />{/if}
						<text class="hr-scatter-title" x={8 - PADDING.left} y={-12}>{names.y}</text>
						<text class="hr-scatter-title" x={ctx.width} y={ctx.height + 40} text-anchor="end">
							{names.x}
						</text>
						{#if active}
							{const at = $derived({ x: ctx.xGet(active), y: ctx.yGet(active) })}
							<line class="hr-scatter-guide" x1={0} x2={at.x} y1={at.y} y2={at.y} />
							<line class="hr-scatter-guide" x1={at.x} x2={at.x} y1={at.y} y2={ctx.height} />
						{/if}
						<g class={["hr-scatter-marks", { dimmed: active !== null }]}>
							{#each painted as d (d.i)}
								<circle
									class={[
										"hr-scatter-point",
										{ dimmed: picked !== null && series[picked]?.key !== d.group },
									]}
									style:--hr-scatter-at={d.i / rows.length}
									style:fill={paint(d)}
									style:stroke={paint(d)}
									cx={ctx.xGet(d)}
									cy={ctx.yGet(d)}
									r={radius(d)}
								/>
							{/each}
						</g>
						<!-- WHY: a full-strength copy over the dimmed points, the way BarChart shows its active bar. -->
						{#if active}
							<circle
								class="hr-scatter-active"
								style:fill={paint(active)}
								cx={ctx.xGet(active)}
								cy={ctx.yGet(active)}
								r={radius(active) + 1}
							/>
						{/if}
					</Svg>
					<Tooltip.Root x="data" y="data" xOffset={TOOLTIP_GAP} yOffset={TOOLTIP_GAP}>
						{#snippet children({ data: d }: { data: Row })}
							<Tooltip.Header value={title(d)} color={paint(d)} />
							<Tooltip.List>
								<Tooltip.Item label={names.x} value={formatX(d.x)} />
								<Tooltip.Item label={names.y} value={formatY(d.y)} />
								{#if sizeKey}
									<Tooltip.Item
										label={names.size}
										value={d.size === null ? words.noData : formatSize(d.size)}
									/>
								{/if}
							</Tooltip.List>
						{/snippet}
					</Tooltip.Root>
				{/snippet}
			</Chart>
		{/if}
	</ChartPlot>
	{#if showLegend && series.length > 0 && rows.length > 0}
		<Legend
			items={series.map((s) => ({ label: s.label, value: 0, color: s.color }))}
			layout="horizontal"
			showValue={false}
			bind:hoveredIndex={picked}
		/>
	{/if}
</div>
