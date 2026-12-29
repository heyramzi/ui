<script lang="ts" generics="TData extends Record<string, unknown>">
	// =========================
	// IMPORTS
	// =========================
	import { curveMonotoneX } from "d3-shape";
	import { getChartContext, Highlight, Spline } from "layerchart";
	import Reveal from "#src/charts/reveal.svelte";

	// =========================
	// TYPES
	// =========================
	interface Props {
		/** `at` is where a row sits on the chart's one value scale, or null for a gap. */
		lines: { key: string; color: string; at: (d: TData) => number | null }[];
		/** Whether line `i` fades, while the legend points at something else. */
		stepsBack: (i: number) => boolean;
	}

	// =========================
	// PROPS
	// =========================
	let { lines, stepsBack }: Props = $props();

	const ctx = getChartContext<TData>();

	// =========================
	// DERIVED
	// =========================
	const row = $derived(ctx.tooltip.data);
</script>

<!-- =========================== -->
<!-- BAR LINES -->
<!-- =========================== -->
<Reveal>
	{#each lines as line, i (line.key)}
		<g class={["hr-hover-dim", { "hr-hover-dimmed": stepsBack(i) }]}>
			<!-- WHY 2 strokes: the card's colour under the line keeps it apart from a bar of its own shade. -->
			<Spline y={line.at} curve={curveMonotoneX} class="hr-bar-line hr-bar-line-edge" />
			<Spline y={line.at} curve={curveMonotoneX} class="hr-bar-line" style="stroke: {line.color}" />
		</g>
	{/each}
</Reveal>
{#if row}
	{#each lines as line (line.key)}
		{#if line.at(row) !== null}
			<Highlight data={row} y={line.at} points={{ fill: line.color }} />
		{/if}
	{/each}
{/if}
