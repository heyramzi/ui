<script lang="ts" generics="TData extends Record<string, unknown>">
	// =========================
	// IMPORTS
	// =========================
	import "#src/charts/chart-tokens.css";
	import "#src/charts/bar-chart.css";
	import { Axis, Bar, Bars, Chart, Highlight, Svg, Tooltip, type ChartState } from "layerchart";
	import Backdrop from "#src/charts/backdrop.svelte";
	import BarDither from "#src/charts/bar-dither.svelte";
	import BarLines from "#src/charts/bar-lines.svelte";
	import { chartTable } from "#src/charts/chart-a11y.js";
	import ReferenceLine, { type ChartReference } from "#src/charts/reference-line.svelte";
	import ChartPlot from "#src/charts/chart-plot.svelte";
	import { chartLabels, type ChartLabels } from "#src/charts/labels.js";
	import { scaleBand, type ScaleBand } from "d3-scale";
	import { dualAxis } from "#src/charts/dual-axis.js";
	import Figure from "#src/charts/figure.svelte";
	import { FILL_TILES, FILL_TINT, type ChartBackdrop, type ChartFill } from "#src/charts/fills.js";
	import { TOOLTIP_GAP, TOOLTIP_TOP } from "#src/charts/motion.js";
	import PatternTile from "#src/charts/pattern-tile.svelte";
	import { labelTicks, TICK_DROP } from "#src/charts/label-ticks.js";
	import { valueTick } from "#src/charts/primitives/chart-utils.js";
	import { stackSeries } from "#src/charts/stack.js";
	import { valueAxis } from "#src/charts/value-axis.js";
	import ZeroLine from "#src/charts/zero-line.svelte";

	// =========================
	// TYPES
	// =========================
	type Series = { key: keyof TData & string; label: string; color: string };
	type Line = {
		key: keyof TData & string;
		label?: string;
		color?: string;
		/** `"right"` gives the line a second value axis, for a measure in another unit. */
		axis?: "left" | "right";
		/** Writes the line's values, and the right axis. Defaults to `formatValue`. */
		format?: (v: number) => string;
	};

	interface Props {
		data: TData[];
		xKey: keyof TData & string;
		/** The bar's value. Required unless `series` is set. */
		yKey?: keyof TData & string;
		/** Stacks these keys into one bar per row; the bar's value is their sum. */
		series?: Series[];
		/** Lines over the bars, on the same rows. For vertical bars only. */
		lines?: Line[];
		color?: string;
		/** A fill per bar, for bands whose meaning changes along the axis. */
		colorOf?: (d: TData) => string;
		/** Fills with a dither or a pattern in the series colour, in place of the solid colour. */
		fill?: ChartFill;
		/** A faded pattern behind the series, in place of the grid lines. */
		backdrop?: ChartBackdrop;
		/** Body height in px, or "fill" to grow to the parent's height (parent must
		 * be a flex column that gives the chart a determinate height). Default 240. */
		height?: number | "fill";
		orientation?: "vertical" | "horizontal";
		/** Left padding for horizontal charts (label space). Default 80. */
		leftPadding?: number;
		formatValue?: (v: number) => string;
		formatX?: (v: unknown) => string;
		/** A dashed line at a target, budget or limit. The value axis always reaches it. */
		reference?: ChartReference;
		/** Axis tick label. Return "" to skip a tick. Defaults to formatX. */
		formatTick?: (v: unknown) => string;
		/** The chart's accessible name and the hidden data table's caption. */
		label?: string;
		/** Column header for the x values in the hidden table. Defaults to xKey. */
		xLabel?: string;
		/** Column header for the y values in the sr-only table, and the tooltip's label. */
		yLabel?: string;
		/** Translates the words the chart writes itself. */
		labels?: Partial<ChartLabels>;
		/** Extra tooltip rows under the value, for a second measure of the same row. */
		details?: (d: TData) => { label: string; value: string }[];
		/** Show the value/label figure above the chart. */
		showFigure?: boolean;
		class?: string;
	}

	// =========================
	// PROPS
	// =========================
	let {
		data,
		xKey,
		yKey,
		series,
		lines: linesInput,
		color = "var(--chart-series-1)",
		colorOf,
		fill,
		backdrop,
		height = 240,
		orientation = "vertical",
		leftPadding = 80,
		formatValue = (v) => v.toLocaleString(),
		formatX = (v) => String(v),
		formatTick,
		reference,
		label,
		xLabel,
		yLabel,
		labels,
		details,
		showFigure = true,
		class: className,
	}: Props = $props();

	// =========================
	// STATE
	// =========================
	const propsId = $props.id();
	const uid = `hr-bar-${propsId}`;
	let active = $state<TData | null>(null);
	let context = $state<ChartState<TData, ScaleBand<string>, ScaleBand<string>>>();

	// =========================
	// FUNCTIONS
	// =========================

	// WHY: the tooltip header calls this so it re-runs per active band; an unread {@const} runs once.

	// The microtask defers the state write out of template evaluation.
	function trackActive(d: TData): string {
		queueMicrotask(() => {
			active = d;
		});
		return formatX(d[xKey]);
	}

	function step(i: number | null) {
		if (i === null) {
			context?.tooltip.hide();
			active = null;
			return;
		}
		context?.tooltip.show({ data: data[i] });
	}

	function valueOf(d: TData): number {
		if (series) return series.reduce((sum, s) => sum + Number(d[s.key] ?? 0), 0);
		return Number(yKey ? (d[yKey] ?? 0) : 0);
	}

	/** Every value some lines reach. */
	function reach(some: { key: keyof TData & string }[]): number[] {
		return data.flatMap((d) => some.map((l) => Number(d[l.key] ?? 0)));
	}

	/** Where one series' segment starts and ends inside its stacked bar. */
	function span(d: TData, key: string): [number, number] {
		const [row] = stackSeries([d], seriesKeys).rows;
		const band = row[key];
		return band ? [band.from, band.to] : [0, 0];
	}

	/** What paints one row's bar: a dither has a pattern per bar, the others share one per layer. */
	function paint(layer: number, d: TData): string {
		if (!fill) return layers[layer].color;
		if (fill !== "dither") return `url(#${uid}-${layer})`;
		return `url(#${uid}-${layer}-${layers[layer].rows.findIndex((r) => r[xKey] === d[xKey])})`;
	}

	// =========================
	// DERIVED
	// =========================
	const words = $derived(chartLabels(labels));
	const horizontal = $derived(orientation === "horizontal");
	const lines = $derived(
		horizontal
			? []
			: (linesInput ?? []).map((l, i) => ({
					...l,
					label: l.label ?? l.key,
					// The bars hold the first colours of the palette.
					color: l.color ?? `var(--chart-series-${(((series?.length ?? 1) + i) % 6) + 1})`,
					format: l.format ?? formatValue,
					at: (d: TData): number | null =>
						d[l.key] == null ? null : Number(d[l.key]) * (l.axis === "right" ? rightScale : 1),
				})),
	);
	const rightLines = $derived(lines.filter((l) => l.axis === "right"));
	const seriesKeys = $derived((series ?? []).map((s) => s.key));
	const stack = $derived(series ? stackSeries(data, seriesKeys) : null);
	const levels = $derived([
		reference?.value ?? 0,
		...(stack ? [stack.low, stack.high] : data.map(valueOf)),
		...reach(lines.filter((l) => l.axis !== "right")),
	]);
	const low = $derived(Math.min(0, ...levels));
	const high = $derived(Math.max(0, ...levels));
	// A right-axis line is drawn on the bars' scale, stretched so both axes share one grid and one zero.
	const axes = $derived.by(() => {
		if (rightLines.length === 0) return null;
		const right = reach(rightLines);
		return dualAxis(high, Math.max(0, ...right), {
			leftMin: low,
			rightMin: Math.min(0, ...right),
		});
	});
	const rightScale = $derived(axes ? axes.left.max / axes.right.max : 1);
	// On a narrow plot 4 values run into each other.
	const tickCount = $derived(
		horizontal && context ? Math.max(2, Math.min(4, Math.floor(context.width / 72))) : undefined,
	);
	const axis = $derived(
		axes
			? { domain: [axes.left.min, axes.left.max], nice: false, ticks: axes.left.ticks }
			: valueAxis(low, high, tickCount),
	);
	const rightTick = $derived(
		valueTick(rightLines[0]?.format ?? formatValue, axes ? [axes.right.min, axes.right.max] : []),
	);
	const barSeries = $derived(
		series?.map((s) => ({ ...s, at: (d: TData) => Number(d[s.key] ?? 0) })) ?? [
			{ key: "value", label: yLabel ?? String(yKey ?? "value"), color, at: valueOf },
		],
	);
	// With lines the figure is one row's values, bars then lines, so it's the legend too.
	const reading = $derived(lines.length > 0 ? (active ?? data.at(-1)) : undefined);
	/** A stack's figure is one number per part, so its colours have a name before anyone points at a bar. */
	const parts = $derived(
		series && lines.length === 0 && data.length > 0
			? barSeries.map((s) => ({
					...s,
					value: (active ? [active] : data).reduce((sum, d) => sum + s.at(d), 0),
				}))
			: null,
	);
	/** Where zero sits in px, for bars under it and for the parts of a stack to grow from as one. */
	const zeroAt = $derived.by(() => {
		if ((axis.domain[0] >= 0 && !series) || !context) return undefined;
		return Number(horizontal ? context.xScale(0) : context.yScale(0));
	});
	const total = $derived(data.reduce((sum, d) => sum + valueOf(d), 0));
	const valueLabel = $derived(yLabel ?? String(yKey ?? "value"));
	const grows = $derived(height === "fill");
	// One Bars layer per fill: a stacked series, a colorOf group, or the single color.
	const layers = $derived.by(() => {
		if (series) {
			return series.map((s) => ({
				key: s.key,
				color: s.color,
				rows: data,
				at: (d: TData) => span(d, s.key),
			}));
		}
		const groups = new Map<string, TData[]>();
		for (const d of data) {
			const c = colorOf?.(d) ?? color;
			groups.set(c, [...(groups.get(c) ?? []), d]);
		}
		return [...groups].map(([c, rows]) => ({ key: c, color: c, rows, at: undefined }));
	});
	const activePaint = $derived.by(() => {
		const d = active;
		if (!d) return color;
		const at = layers.findIndex((l) => l.rows.some((r) => r[xKey] === d[xKey]));
		return at < 0 ? color : paint(at, d);
	});

	const tick = $derived(valueTick(formatValue, axis.domain));
	const table = $derived.by(() => {
		const values = chartTable(
			data,
			(d) => formatX(d[xKey]),
			[
				...(series
					? series.map((s) => ({ label: s.label, value: (d: TData) => d[s.key] ?? 0 }))
					: [{ label: valueLabel, value: valueOf }]),
				...lines.map((l) => ({
					label: l.label,
					value: (d: TData) => d[l.key],
					format: l.format,
				})),
			],
			formatValue,
			{ xLabel: xLabel ?? xKey, labels: words },
		);
		if (!details) return values;
		// The tooltip's extra rows are read out too.
		const extra = data.map(details);
		const names = [...new Set(extra.flatMap((rows) => rows.map((r) => r.label)))];
		return {
			...values,
			columns: [...values.columns, ...names],
			rows: values.rows.map((row, i) => ({
				...row,
				cells: [
					...row.cells,
					...names.map((name) => extra[i].find((r) => r.label === name)?.value ?? words.noData),
				],
			})),
		};
	});
</script>

<!-- =========================== -->
<!-- BAR CHART -->
<!-- =========================== -->
<!-- WHY: leaving only resets the hover readout; the keyboard path is ChartPlot's. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class={[
		`hr-bar-chart ${className ?? ""}`,
		{
			"hr-bar-horizontal": horizontal,
			"hr-bar-fill": grows,
			"hr-bar-has-active": active !== null,
			"hr-bar-signed": zeroAt !== undefined,
		},
	]}
	style:--hr-bar-zero={zeroAt === undefined ? undefined : `${zeroAt}px`}
	onpointerleave={(e) => {
		if (e.pointerType !== "touch") active = null;
	}}
>
	{#if showFigure && reading}
		<Figure
			series={[
				...barSeries.map((s) => ({ ...s, value: s.at(reading) })),
				...lines
					.filter((l) => reading[l.key] != null)
					.map((l) => ({ ...l, value: Number(reading[l.key]) })),
			]}
			eyebrow={formatX(reading[xKey])}
			format={formatValue}
			size="md"
		/>
	{:else if showFigure && parts}
		<Figure
			series={parts}
			eyebrow={active ? formatX(active[xKey]) : words.total}
			format={formatValue}
			size="md"
		/>
	{:else if showFigure}
		<Figure
			value={active ? valueOf(active) : data.length > 0 ? total : "—"}
			color="var(--chart-series-1)"
			eyebrow={active ? formatX(active[xKey]) : words.total}
			format={formatValue}
			size="md"
		/>
	{/if}

	<ChartPlot
		class="hr-chart-body"
		height={grows ? null : `${height}px`}
		label={label ?? "Bar chart"}
		{table}
		onStep={step}
	>
		{#if data.length === 0}
			<div class="empty"><p>{words.noData}</p></div>
		{:else}
			<Chart
				{data}
				x={horizontal ? valueOf : xKey}
				y={horizontal ? xKey : valueOf}
				xScale={horizontal ? undefined : scaleBand().padding(0.3)}
				yScale={horizontal ? scaleBand().padding(0.3) : undefined}
				xDomain={horizontal ? axis.domain : undefined}
				yDomain={horizontal ? undefined : axis.domain}
				xNice={horizontal && axis.nice}
				yNice={!horizontal && axis.nice}
				padding={{
					left: horizontal ? leftPadding : 48,
					bottom: 28,
					top: horizontal && reference ? 24 : 8,
					right: axes ? 48 : 12,
				}}
				tooltipContext={{ mode: "band" }}
				bind:context
			>
				<Svg aria-hidden="true">
					{#if horizontal}
						<Axis placement="left" format={(v) => (formatTick ?? formatX)(v)} />
						<Axis placement="bottom" format={(v) => tick(Number(v))} ticks={axis.ticks} />
						{#if !backdrop}
							<g class="hr-bar-grid">
								<Axis placement="bottom" grid rule={false} ticks={axis.ticks} format={() => ""} />
							</g>
						{/if}
					{:else}
						<Axis placement="left" format={(v) => tick(Number(v))} ticks={axis.ticks} />
						<Axis
							placement="bottom"
							tickLength={TICK_DROP}
							format={(v) => (formatTick ?? formatX)(v)}
							ticks={labelTicks(formatTick ?? formatX)}
						/>
						{#if !backdrop}
							<g class="hr-bar-grid">
								<Axis placement="left" grid rule={false} ticks={axis.ticks} format={() => ""} />
							</g>
						{/if}
					{/if}
					{#if axes}
						<g
							class="hr-axis-tone"
							style:--hr-axis-tone={rightLines.length === 1 ? rightLines[0].color : undefined}
						>
							<Axis
								placement="right"
								domain={[axes.right.min, axes.right.max]}
								format={(v) => rightTick(Number(v))}
								ticks={axes.right.ticks}
							/>
						</g>
					{/if}
					{#if backdrop}
						<Backdrop pattern={backdrop} />
					{/if}
					<ZeroLine {horizontal} />
					{#each layers as layer, i (layer.key)}
						{const span = $derived(horizontal ? { x: layer.at } : { y: layer.at })}
						{const style = $derived(`fill: ${fill ? `url(#${uid}-${i})` : layer.color}`)}
						{#if fill && fill !== "dither"}
							<PatternTile
								id="{uid}-{i}"
								tile={FILL_TILES[fill]}
								color={layer.color}
								tint={FILL_TINT}
							/>
						{/if}
						{#if fill === "dither"}
							{#each layer.rows as d, j (j)}
								<BarDither
									id="{uid}-{i}-{j}"
									color={layer.color}
									span={layer.at?.(d) ?? [0, valueOf(d)]}
									{horizontal}
								/>
							{/each}
							<Bars data={layer.rows}>
								{#each layer.rows as d, j (j)}
									<Bar
										data={d}
										{...layer.at ? span : {}}
										rounded="edge"
										radius={layer.at ? 0 : 4}
										style="fill: {paint(i, d)}"
										class="hr-bar-bars"
									/>
								{/each}
							</Bars>
						{:else if layer.at}
							<Bars {...span} {style} class="hr-bar-bars" />
						{:else}
							<Bars data={layer.rows} rounded="edge" radius={4} {style} class="hr-bar-bars" />
						{/if}
					{/each}
					<!-- WHY: the band tooltip layer eats pointer events, so bar :hover never
				     fires. The active bar is a Highlight copy; motion "none" keeps it from
				     sliding between bands. -->
					{#if !series}
						<Highlight
							motion="none"
							bar={{ rounded: "edge", radius: 4, fill: activePaint, class: "hr-bar-active" }}
						/>
					{:else if active}
						{#each layers as layer, i (layer.key)}
							{const span = $derived(horizontal ? { x: layer.at } : { y: layer.at })}
							<Bars
								data={[active]}
								{...span}
								style="fill: {paint(i, active)}"
								class="hr-bar-active"
							/>
						{/each}
					{/if}
					{#if reference}
						<ReferenceLine {reference} upright={horizontal} edge />
					{/if}
					{#if lines.length > 0}
						<BarLines {lines} />
					{/if}
				</Svg>
				<Tooltip.Root
					x={horizontal ? "pointer" : "data"}
					y={horizontal ? "data" : TOOLTIP_TOP}
					xOffset={TOOLTIP_GAP}
				>
					{#snippet children({ data: d })}
						<Tooltip.Header value={trackActive(d as TData)} />
						<Tooltip.List>
							{#if series}
								{#each series as s (s.key)}
									<Tooltip.Item
										label={s.label}
										value={formatValue(Number(d[s.key] ?? 0))}
										color={s.color}
									/>
								{/each}
								<!-- WHY a clear dot: it keeps this label in line with the ones above. -->
								<Tooltip.Item
									label={words.total}
									value={formatValue(valueOf(d as TData))}
									color="transparent"
								/>
							{:else}
								<Tooltip.Item
									label={valueLabel}
									value={formatValue(valueOf(d as TData))}
									color={colorOf ? colorOf(d as TData) : color}
								/>
								{#each details?.(d as TData) ?? [] as row (row.label)}
									<Tooltip.Item label={row.label} value={row.value} color="transparent" />
								{/each}
							{/if}
							{#each lines as l (l.key)}
								{#if d[l.key] != null}
									<Tooltip.Item
										label={l.label}
										value={l.format(Number(d[l.key]))}
										color={l.color}
									/>
								{/if}
							{/each}
						</Tooltip.List>
					{/snippet}
				</Tooltip.Root>
			</Chart>
		{/if}
	</ChartPlot>
</div>
