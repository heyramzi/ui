<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import "#src/charts/chart-tokens.css";
	import "#src/charts/treemap-chart.css";
	import { Chart, Svg, Tooltip, type ChartState } from "layerchart";
	import { chartTable } from "#src/charts/chart-a11y.js";
	import ChartPlot from "#src/charts/chart-plot.svelte";
	import { shareText } from "#src/charts/funnel.js";
	import { chartLabels, type ChartLabels } from "#src/charts/labels.js";
	import { TOOLTIP_GAP } from "#src/charts/motion.js";
	import { textMeasure } from "#src/charts/text-width.js";
	import {
		HEAD_SIZE,
		LINE,
		treemapBlocks,
		treemapLayout,
		type TreemapItem,
		type TreemapTile,
	} from "#src/charts/treemap.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		/** A list of `{ label, value }`, or groups of them: `{ label, children }`. A value of
		 * 0 or under has no tile. */
		data: TreemapItem[];
		/** The tiles of a plain list. Groups take the series colours in order, and an item's own
		 * `color` overrides either. Smaller tiles are lighter. */
		color?: string;
		/** Body height in px, or "fill" to grow to the parent's height (parent must
		 * be a flex column that gives the chart a determinate height). Default 320. */
		height?: number | "fill";
		formatValue?: (v: number) => string;
		/** The chart's accessible name and the hidden data table's caption. */
		label?: string;
		/** Column header for the tiles in the hidden table. */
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
		height = 320,
		formatValue = (v) => v.toLocaleString(),
		label,
		xLabel = "Item",
		yLabel = "Value",
		labels,
		class: className,
	}: Props = $props();

	// =========================
	// STATE
	// =========================
	let context = $state<ChartState<TreemapTile>>();
	let root = $state<HTMLElement>();
	let width = $state(0);
	let depth = $state(0);

	// =========================
	// FUNCTIONS
	// =========================
	/** The smallest tile's share of its colour, in percent. The rest is the card behind it. */
	const LIGHTEST = 60;

	function step(i: number | null) {
		if (i === null) context?.tooltip.hide();
		else context?.tooltip.show({ data: tiles[i] });
	}

	/**
	 * A lifted finger leaves before its tap clicks. LayerChart hides the tooltip on that leave and
	 * the click shows it again, but it can only call off one hide.
	 */
	function leave(e: PointerEvent) {
		if (e.pointerType !== "touch") step(null);
	}

	function tapAway(e: PointerEvent) {
		if (active && !root?.contains(e.target as Node)) step(null);
	}

	function tone(d: TreemapTile): string {
		const share = LIGHTEST + d.weight * (100 - LIGHTEST);
		return `color-mix(in oklab, ${d.color} ${share}%, var(--card, var(--background)))`;
	}

	// =========================
	// DERIVED
	// =========================
	const words = $derived(chartLabels(labels));
	const blocks = $derived(treemapBlocks(data, color));
	const rows = $derived(blocks.flatMap((block) => block.rows));
	const measure = $derived(textMeasure(root));
	const map = $derived(treemapLayout(blocks, { width, height: depth }, formatValue, measure));
	const tiles = $derived(map.tiles);
	const fill = $derived(height === "fill");
	const active = $derived(context?.tooltip.data ?? null);
	const table = $derived(
		chartTable(
			rows,
			(d) => (d.group === null ? d.label : `${d.label}, ${d.group}`),
			[
				{ label: yLabel, value: (d) => d.value },
				{ label: words.shareOfTotal, value: (d) => d.share, format: shareText },
			],
			formatValue,
			{ xLabel, labels: words },
		),
	);
</script>

<svelte:document onpointerdown={tapAway} />

<!-- =========================== -->
<!-- TREEMAP CHART -->
<!-- =========================== -->
<div bind:this={root} class={["hr-treemap-chart", className, { "hr-treemap-fill": fill }]}>
	<ChartPlot
		class="hr-chart-body"
		height={fill ? null : `${height}px`}
		label={label ?? "Treemap"}
		{table}
		onStep={step}
	>
		{#if rows.length === 0}
			<div class="empty"><p>{words.noData}</p></div>
		{:else}
			<div class="hr-treemap-plot" bind:clientWidth={width} bind:clientHeight={depth}>
				<!-- WHY these scales: a tile's place is already in px, and the tooltip finds it through them. -->
				<Chart
					data={tiles}
					x={(d: TreemapTile) => d.x + d.width / 2}
					y={(d: TreemapTile) => d.y + d.height / 2}
					xDomain={[0, width]}
					yDomain={[depth, 0]}
					bind:context
				>
					<Svg aria-hidden="true">
						{#each map.heads as head (head.label)}
							<text class="hr-treemap-head" x={head.x} y={head.y + HEAD_SIZE} font-size={HEAD_SIZE}>
								<tspan class="hr-treemap-name">{head.label}</tspan>
								{#if head.value !== null}<tspan dx="3">{head.value}</tspan>{/if}
							</text>
						{/each}
						{#each tiles as d (d.i)}
							{const inset = $derived(d.text?.size === 11 ? 5 : 8)}
							<!-- WHY: the click is for touch, and the arrow keys reach every tile through ChartPlot. -->
							<!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
							<g
								class="hr-treemap-tile"
								style:--hr-treemap-i={d.i}
								style:--hr-treemap-tone={tone(d)}
								onpointerenter={() => step(d.i)}
								onpointerleave={leave}
								onclick={() => step(d.i)}
							>
								<g class={["hr-treemap-face", { dimmed: active !== null && active.i !== d.i }]}>
									<rect
										x={d.x}
										y={d.y}
										width={d.width}
										height={d.height}
										style:rx="min(var(--radius-sm), {Math.min(d.width, d.height) / 4}px)"
									/>
									{#if d.text}
										<text font-size={d.text.size} y={d.y + inset + d.text.size * 0.95}>
											{#each d.text.lines as line, i (i)}
												<tspan
													class="hr-treemap-name"
													x={d.x + inset}
													dy={i === 0 ? 0 : d.text.size * LINE}
												>
													{line}
												</tspan>
											{/each}
											{#if d.text.value !== null}
												<tspan x={d.x + inset} dy={d.text.size * LINE}>{d.text.value}</tspan>
											{/if}
										</text>
									{/if}
								</g>
							</g>
						{/each}
					</Svg>
					<Tooltip.Root x="data" y="data" xOffset={TOOLTIP_GAP} yOffset={TOOLTIP_GAP}>
						{#snippet children({ data: d }: { data: TreemapTile })}
							<Tooltip.Header value={d.label} />
							<Tooltip.List>
								<Tooltip.Item label={yLabel} value={formatValue(d.value)} color={tone(d)} />
								{#if d.group !== null && d.groupShare !== null}
									<Tooltip.Item label={words.shareOf(d.group)} value={shareText(d.groupShare)} />
								{/if}
								<Tooltip.Item label={words.shareOfTotal} value={shareText(d.share)} />
							</Tooltip.List>
						{/snippet}
					</Tooltip.Root>
				</Chart>
			</div>
		{/if}
	</ChartPlot>
</div>
