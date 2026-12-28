<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import "#src/charts/chart-tokens.css";
	import "#src/charts/sankey-chart.css";
	import { Chart, Svg, Tooltip, type ChartState } from "layerchart";
	import { chartTable } from "#src/charts/chart-a11y.js";
	import ChartPlot from "#src/charts/chart-plot.svelte";
	import { shareText } from "#src/charts/funnel.js";
	import { chartLabels, type ChartLabels } from "#src/charts/labels.js";
	import { TOOLTIP_GAP } from "#src/charts/motion.js";
	import Reveal from "#src/charts/reveal.svelte";
	import {
		LABEL_LINE,
		LABEL_SIZE,
		linkPath,
		NODE_WIDTH,
		sankeyGraph,
		sankeyPath,
		sankeyPlaces,
		type PlacedNode,
		type SankeyLink,
		type SankeyNode,
	} from "#src/charts/sankey.js";
	import { textMeasure } from "#src/charts/text-width.js";

	// =========================
	// TYPES
	// =========================
	/** A node or a link as the arrow keys and the tooltip know it. */
	type Stop = {
		i: number;
		kind: "node" | "link";
		/** Its place in the graph's nodes or links. */
		at: number;
		name: string;
		value: number;
		share: number;
		shareLabel: string;
		color: string;
	};
	type Point = Stop & { x: number; y: number };

	interface Props {
		/** The links: `{ source, target, value }`, where a source and a target are node ids. Flows run
		 * one way, so a link back to an earlier node throws. A value of 0 or under isn't drawn. */
		data: SankeyLink[];
		/** Names and colours for the ids in `data`. Without one, a node shows its id. */
		nodes?: SankeyNode[];
		/** Body height in px, or "fill" to grow to the parent's height (parent must
		 * be a flex column that gives the chart a determinate height). Default 320. */
		height?: number | "fill";
		formatValue?: (v: number) => string;
		/** The chart's accessible name and the hidden data table's caption. */
		label?: string;
		/** Column header for the nodes and links in the hidden table. */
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
		nodes: info,
		height = 320,
		formatValue = (v) => v.toLocaleString(),
		label,
		xLabel = "Flow",
		yLabel = "Value",
		labels,
		class: className,
	}: Props = $props();

	// =========================
	// STATE
	// =========================
	let context = $state<ChartState<Point>>();
	let root = $state<HTMLElement>();
	let width = $state(0);
	let depth = $state(0);

	// =========================
	// FUNCTIONS
	// =========================
	/** How thick a link is to a pointer, at least. A clear stroke makes up the rest of a thin one. */
	const REACH = 10;

	function step(i: number | null) {
		if (i === null) context?.tooltip.hide();
		else context?.tooltip.show({ data: points[i] });
	}

	/**
	 * The click is for touch, where a lifted finger leaves before its tap clicks. LayerChart hides
	 * the tooltip on that leave and the click shows it again, but it can only call off one hide.
	 */
	function point(kind: Stop["kind"], at: number) {
		const show = () => step(stopOf(kind, at));
		return { onpointerenter: show, onclick: show, onpointerleave: leave };
	}

	function leave(e: PointerEvent) {
		if (e.pointerType !== "touch") step(null);
	}

	function tapAway(e: PointerEvent) {
		if (active && !root?.contains(e.target as Node)) step(null);
	}

	function stopOf(kind: Stop["kind"], at: number): number {
		return stops.findIndex((d) => d.kind === kind && d.at === at);
	}

	function anchor(d: Stop): Point {
		if (d.kind === "node") {
			const n = places.nodes[d.at];
			return { ...d, x: (n?.x ?? 0) + NODE_WIDTH, y: (n?.y ?? 0) + (n?.height ?? 0) / 2 };
		}
		const l = places.links[d.at];
		return { ...d, x: l ? (l.x0 + l.x1) / 2 : 0, y: l ? (l.y0 + l.y1) / 2 : 0 };
	}

	// =========================
	// DERIVED
	// =========================
	const words = $derived(chartLabels(labels));
	const graph = $derived(sankeyGraph(data, info));
	const measure = $derived(textMeasure(root));
	const places = $derived(sankeyPlaces(graph, { width, height: depth }, formatValue, measure));
	// Each node, then the links that leave it, so the keys and the table read as an outline.
	const stops = $derived(
		graph.nodes
			.flatMap((n): Omit<Stop, "i">[] => [
				{
					kind: "node",
					at: n.i,
					name: n.label,
					value: n.value,
					share: n.value / graph.total,
					shareLabel: words.shareOfTotal,
					color: n.color,
				},
				...graph.links
					.filter((l) => l.source === n.i)
					.map((l) => ({
						kind: "link" as const,
						at: l.i,
						name: words.flow(n.label, graph.nodes[l.target].label),
						value: l.value,
						share: l.share,
						shareLabel: words.shareOf(n.label),
						color: n.color,
					})),
			])
			.map((d, i) => ({ ...d, i })),
	);
	const points = $derived(stops.map(anchor));
	// Thin links lie over wide ones, where a pointer can still reach them.
	const drawn = $derived([...places.links].sort((a, b) => b.width - a.width));
	const fill = $derived(height === "fill");
	const active = $derived(context?.tooltip.data ?? null);
	const lit = $derived(
		active
			? sankeyPath(graph.links, active.kind === "node" ? { node: active.at } : { link: active.at })
			: null,
	);
	const columns = $derived([{ label: yLabel, value: (d: Stop) => d.value }]);
	const table = $derived({
		...chartTable(stops, (d) => d.name, columns, formatValue, { xLabel, labels: words }),
		// A node repeats what its links carry, so the summary is of the links alone.
		summary: chartTable(
			stops.filter((d) => d.kind === "link"),
			(d) => d.name,
			columns,
			formatValue,
			{ labels: words },
		).summary,
	});
</script>

{#snippet name(n: PlacedNode, text: NonNullable<PlacedNode["text"]>)}
	{#if n.side === "middle"}
		<text x={text.x} y={text.y} dy="0.35em" text-anchor="middle">
			<tspan class="hr-sankey-name">{n.label}</tspan>
			{#if text.value !== null}<tspan dx="1">{text.value}</tspan>{/if}
		</text>
	{:else}
		{const rows = $derived([...text.lines, ...(text.value === null ? [] : [text.value])])}
		{#each rows as row, i (i)}
			<text
				class={{ "hr-sankey-name": i < text.lines.length }}
				x={text.x}
				y={text.y + (i - (rows.length - 1) / 2) * LABEL_LINE}
				dy="0.35em"
				text-anchor={n.side === "start" ? "end" : "start"}
			>
				{row}
			</text>
		{/each}
	{/if}
{/snippet}

<svelte:document onpointerdown={tapAway} />

<!-- =========================== -->
<!-- SANKEY CHART -->
<!-- =========================== -->
<div bind:this={root} class={["hr-sankey-chart", className, { "hr-sankey-fill": fill }]}>
	<ChartPlot
		class="hr-chart-body"
		height={fill ? null : `${height}px`}
		label={label ?? "Sankey chart"}
		{table}
		onStep={step}
	>
		{#if graph.links.length === 0}
			<div class="empty"><p>{words.noData}</p></div>
		{:else}
			<div class="hr-sankey-plot" bind:clientWidth={width} bind:clientHeight={depth}>
				<!-- WHY these scales: places are already in px, and the tooltip finds them through these. -->
				<Chart data={points} x="x" y="y" xDomain={[0, width]} yDomain={[depth, 0]} bind:context>
					<!-- WHY no roles: the arrow keys reach every node and link through ChartPlot. -->
					<Svg aria-hidden="true">
						<Reveal>
							{#each drawn as l (l.i)}
								<!-- svelte-ignore a11y_no_static_element_interactions -->
								<path
									class={[
										"hr-sankey-link",
										{ lit: lit?.links.has(l.i), dimmed: lit && !lit.links.has(l.i) },
									]}
									style:fill={graph.nodes[l.source].color}
									stroke-width={Math.max(0, REACH - l.width)}
									d={linkPath(l)}
									{...point("link", l.i)}
								/>
							{/each}
							{#each places.nodes as n (n.i)}
								<!-- svelte-ignore a11y_no_static_element_interactions -->
								<rect
									class={["hr-sankey-node", { dimmed: lit && !lit.nodes.has(n.i) }]}
									style:fill={n.color}
									x={n.x}
									y={n.y}
									width={NODE_WIDTH}
									height={Math.max(1, n.height)}
									rx={Math.min(3, n.height / 2)}
									{...point("node", n.i)}
								/>
							{/each}
						</Reveal>
						<g class="hr-sankey-labels" font-size={LABEL_SIZE}>
							{#each places.nodes as n (n.i)}
								{#if n.text}
									<!-- svelte-ignore a11y_no_static_element_interactions -->
									<g
										class={["hr-sankey-label", { dimmed: lit && !lit.nodes.has(n.i) }]}
										{...point("node", n.i)}
									>
										{@render name(n, n.text)}
									</g>
								{/if}
							{/each}
						</g>
					</Svg>
					<Tooltip.Root x="data" y="data" xOffset={TOOLTIP_GAP} yOffset={TOOLTIP_GAP}>
						{#snippet children({ data: d }: { data: Point })}
							<Tooltip.Header value={d.name} />
							<Tooltip.List>
								<Tooltip.Item label={yLabel} value={formatValue(d.value)} color={d.color} />
								<Tooltip.Item label={d.shareLabel} value={shareText(d.share)} />
							</Tooltip.List>
						{/snippet}
					</Tooltip.Root>
				</Chart>
			</div>
		{/if}
	</ChartPlot>
</div>
