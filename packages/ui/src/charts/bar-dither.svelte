<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import { getChartContext } from "layerchart";
	import { DITHER_TILE, rampDensity } from "#src/charts/dither.js";
	import DitherTile from "#src/charts/dither-tile.svelte";

	// =========================
	// TYPES
	// =========================
	interface Props {
		/** Pattern id, one per bar: each bar fades over its own length. */
		id: string;
		color: string;
		/** Where the bar starts and ends on the value axis. */
		span: [number, number];
		horizontal: boolean;
	}

	// =========================
	// PROPS
	// =========================
	let { id, color, span, horizontal }: Props = $props();

	const ctx = getChartContext();

	// =========================
	// DERIVED
	// =========================
	const scale = $derived(horizontal ? ctx.xScale : ctx.yScale);
	const ends = $derived(span.map((v) => Number(scale(v))));
	const start = $derived(Math.min(...ends));
	const length = $derived(Math.abs(ends[1] - ends[0]));
	/** Solid at the value, thin toward zero, whichever way the bar runs. */
	const density = (at: number) =>
		rampDensity(at / length, ends[0] > ends[1] ? 1 : 0, ends[0] > ends[1] ? 0 : 1);
</script>

<!-- =========================== -->
<!-- BAR DITHER -->
<!-- =========================== -->
{#if length > 0}
	{#if horizontal}
		<DitherTile {id} {color} x={start} width={length} height={DITHER_TILE} {density} />
	{:else}
		<DitherTile
			{id}
			{color}
			y={start}
			width={DITHER_TILE}
			height={length}
			density={(_, y) => density(y)}
		/>
	{/if}
{/if}
