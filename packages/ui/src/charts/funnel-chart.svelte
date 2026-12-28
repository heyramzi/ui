<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import "#src/charts/chart-tokens.css";
	import "#src/charts/funnel-chart.css";
	import { scaleBand, type ScaleBand } from "d3-scale";
	import { Chart, Svg, Tooltip, type ChartState } from "layerchart";
	import { chartTable } from "#src/charts/chart-a11y.js";
	import ChartPlot from "#src/charts/chart-plot.svelte";
	import { rampDensity } from "#src/charts/dither.js";
	import DitherTile from "#src/charts/dither-tile.svelte";
	import { FILL_TILES, FILL_TINT, type ChartFill } from "#src/charts/fills.js";
	import PatternTile from "#src/charts/pattern-tile.svelte";
	import { funnelJoin, funnelStages, shareText, type FunnelStage } from "#src/charts/funnel.js";
	import { chartLabels, type ChartLabels } from "#src/charts/labels.js";
	import { TOOLTIP_GAP, TOOLTIP_TOP } from "#src/charts/motion.js";
	import { playOver } from "#src/charts/reveal/enter.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		/** The stages, first to last. A stage's `color` overrides the chart's. */
		data: FunnelStage[];
		color?: string;
		/** Body height in px, or "fill" to grow to the parent's height (parent must
		 * be a flex column that gives the chart a determinate height). Default 240. */
		height?: number | "fill";
		/** The way the stages run. Vertical leaves long labels more room on a phone. */
		orientation?: "horizontal" | "vertical";
		/** Fills with a dither or a pattern in the series colour, in place of the solid colour. */
		fill?: ChartFill;
		/** `"particles"` gathers particles into the shape as it enters. */
		reveal?: "particles";
		formatValue?: (v: number) => string;
		/** The chart's accessible name and the hidden data table's caption. */
		label?: string;
		/** Column header for the stages in the hidden table. */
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
		height = 240,
		orientation = "horizontal",
		fill,
		reveal,
		formatValue = (v) => v.toLocaleString(),
		label,
		xLabel = "Stage",
		yLabel = "Value",
		labels,
		class: className,
	}: Props = $props();

	// =========================
	// STATE
	// =========================
	const propsId = $props.id();
	const uid = `hr-funnel-${propsId}`;
	type Row = (typeof rows)[number];
	let context = $state<ChartState<Row, ScaleBand<string>, ScaleBand<string>>>();

	// =========================
	// FUNCTIONS
	// =========================
	/** The space between two bars, as a share of a bar and its gap. */
	const GAP = 0.4;

	function step(i: number | null) {
		if (i === null) context?.tooltip.hide();
		else context?.tooltip.show({ data: rows[i] });
	}

	function withParticles(host: HTMLElement) {
		return playOver(host, async () => {
			const { funnelParticles } = await import("#src/charts/reveal/marks.js");
			return () => funnelParticles(host, vertical);
		});
	}

	/** A stage's thickness across a plot `size` px deep. A small stage still shows. */
	function thickness(d: Row, size: number): number {
		return d.value > 0 ? Math.max(3, (d.value / max) * size) : 0;
	}

	// =========================
	// DERIVED
	// =========================
	const words = $derived(chartLabels(labels));
	const rows = $derived(funnelStages(data));
	const max = $derived(Math.max(...rows.map((d) => d.value)) || 1);
	const grows = $derived(height === "fill");
	const vertical = $derived(orientation === "vertical");
	const active = $derived(context?.tooltip.data ?? null);
	// The label grid follows the band scale: a bar, a gap, a bar. In tens, since tracks that add up
	// to under 1fr leave the rest of the row empty.
	const tracks = $derived(
		rows.map(() => `minmax(0, ${10 * (1 - GAP)}fr)`).join(` minmax(0, ${10 * GAP}fr) `),
	);
	const table = $derived(
		chartTable(
			rows,
			(d) => d.label,
			[
				{ label: yLabel, value: (d) => d.value },
				{ label: words.shareOfFirst, value: (d) => d.share, format: shareText },
			],
			formatValue,
			{ xLabel, labels: words },
		),
	);
</script>

{#snippet join(d: Row, pitch: number, across: number, tuck?: number)}
	{const next = $derived(rows[d.i + 1])}
	{#if next}
		<path
			class="hr-funnel-join"
			style:color={d.color ?? color}
			style:fill={d.color ?? color}
			d={funnelJoin({
				from: (d.i + 1 - GAP) * pitch,
				to: (d.i + 1) * pitch,
				mid: across / 2,
				start: thickness(d, across),
				end: thickness(next, across),
				vertical,
				tuck,
			})}
		/>
	{/if}
{/snippet}

{#snippet tile(d: Row, pitch: number, across: number)}
	{const size = $derived(thickness(d, across))}
	{const length = $derived(pitch * (1 - GAP))}
	{#if fill === "dither"}
		<!-- Solid where the stage opens, thinner where people leave it. -->
		<DitherTile
			id="{uid}-{d.i}"
			color={d.color ?? color}
			x={vertical ? (across - size) / 2 : d.i * pitch}
			y={vertical ? d.i * pitch : (across - size) / 2}
			width={Math.max(1, vertical ? size : length)}
			height={Math.max(1, vertical ? length : size)}
			density={(x, y) => rampDensity((vertical ? y : x) / length, 1, 0.3)}
		/>
	{:else if fill}
		<PatternTile
			id="{uid}-{d.i}"
			tile={FILL_TILES[fill]}
			color={d.color ?? color}
			tint={FILL_TINT}
		/>
	{/if}
{/snippet}

{#snippet bar(d: Row, pitch: number, across: number)}
	{const size = $derived(thickness(d, across))}
	{const length = $derived(pitch * (1 - GAP))}
	<rect
		class="hr-funnel-bar"
		style:color={d.color ?? color}
		style:fill={fill ? `url(#${uid}-${d.i})` : (d.color ?? color)}
		style:rx="min(var(--radius-sm), {size / 2}px)"
		x={vertical ? (across - size) / 2 : d.i * pitch}
		y={vertical ? d.i * pitch : (across - size) / 2}
		width={vertical ? size : length}
		height={vertical ? length : size}
	/>
{/snippet}

<!-- =========================== -->
<!-- FUNNEL CHART -->
<!-- =========================== -->
<div
	class={["hr-funnel-chart", className, { "hr-funnel-fill": grows }]}
	{@attach reveal === "particles" && withParticles}
>
	<ChartPlot
		class="hr-chart-body"
		height={grows ? null : `${height}px`}
		label={label ?? "Funnel chart"}
		{table}
		onStep={step}
	>
		{#if rows.length === 0}
			<div class="empty"><p>{words.noData}</p></div>
		{:else}
			<div
				class={["hr-funnel-grid", { vertical, "hr-funnel-has-active": active !== null }]}
				style:--hr-funnel-tracks={tracks}
			>
				<!-- WHY: the hidden table says all this already, and hovering a label is a mouse shortcut. -->
				{#each rows as d (d.i)}
					<!-- svelte-ignore a11y_no_static_element_interactions -->
					<div
						class={["hr-funnel-stage", { active: active?.i === d.i }]}
						style:--hr-funnel-track={d.i * 2 + 1}
						style:--hr-funnel-span={d.i === rows.length - 1 ? 1 : 2}
						aria-hidden="true"
						onpointerenter={() => step(d.i)}
						onpointerleave={() => step(null)}
					>
						<span class="hr-funnel-label">{d.label}</span>
						<span class="hr-funnel-figures">
							<span class="hr-funnel-value">{formatValue(d.value)}</span>
							<span class="hr-funnel-share">{shareText(d.share)}</span>
						</span>
					</div>
				{/each}

				<div class="hr-funnel-plot">
					<Chart
						data={rows}
						x={vertical ? "value" : "i"}
						y={vertical ? "i" : "value"}
						xScale={vertical ? undefined : scaleBand().paddingInner(GAP)}
						yScale={vertical ? scaleBand().paddingInner(GAP) : undefined}
						xDomain={vertical ? [0, max] : undefined}
						yDomain={vertical ? undefined : [0, max]}
						tooltipContext={{ mode: "band" }}
						bind:context
					>
						{#snippet children({ context: ctx })}
							{const along = $derived(vertical ? ctx.height : ctx.width)}
							{const across = $derived(vertical ? ctx.width : ctx.height)}
							{const pitch = $derived(along / (rows.length - GAP))}
							<Svg aria-hidden="true">
								{#each rows as d (d.i)}
									{@render tile(d, pitch, across)}
								{/each}
								<g class="hr-funnel-marks">
									{#each rows as d (d.i)}
										<!-- A patterned bar is see-through, so the join stops at its edge. -->
										{@render join(d, pitch, across, fill ? 0 : undefined)}
									{/each}
									{#each rows as d (d.i)}
										{@render bar(d, pitch, across)}
									{/each}
								</g>
								<!-- WHY: a full-strength copy over the dimmed marks, the way BarChart shows its active bar. -->
								{#if active}
									<g>
										{@render join(active, pitch, across, 0)}
										{@render bar(active, pitch, across)}
									</g>
								{/if}
							</Svg>
							<Tooltip.Root
								x={vertical ? "pointer" : "data"}
								y={vertical ? "data" : TOOLTIP_TOP}
								xOffset={TOOLTIP_GAP}
							>
								{#snippet children({ data: d })}
									<Tooltip.Header value={d.label} />
									<Tooltip.List>
										<Tooltip.Item
											label={yLabel}
											value={formatValue(d.value)}
											color={d.color ?? color}
										/>
										<Tooltip.Item label={words.shareOfFirst} value={shareText(d.share)} />
										{#if d.kept !== null}
											<Tooltip.Item
												label={words.keptFrom(rows[d.i - 1].label)}
												value={shareText(d.kept)}
											/>
										{/if}
									</Tooltip.List>
								{/snippet}
							</Tooltip.Root>
						{/snippet}
					</Chart>
				</div>
			</div>
		{/if}
	</ChartPlot>
</div>
