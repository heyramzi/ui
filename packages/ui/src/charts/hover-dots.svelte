<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import { getChartContext, Highlight } from "layerchart";

	// =========================
	// TYPES
	// =========================
	interface Props {
		/** Gradient id of the crosshair line. */
		cross: string;
		/** Each drawn line: its key in the chart's rows, and its colour. */
		series: { key: string; color: string }[];
	}

	// =========================
	// PROPS
	// =========================
	let { cross, series }: Props = $props();

	const ctx = getChartContext<Record<string, unknown>>();

	// =========================
	// DERIVED
	// =========================
	const row = $derived(ctx.tooltip.data);
</script>

<!-- =========================== -->
<!-- HOVER DOTS -->
<!-- =========================== -->
<Highlight lines={{ style: `stroke: url(#${cross})` }} />
<!-- WHY one per series with its own data: a bare Highlight marks only the last series, in that area's paint. -->
{#if row}
	{#each series as s (s.key)}
		{#if row[s.key] != null}
			<Highlight data={row} y={s.key} points={{ fill: s.color }} />
		{/if}
	{/each}
{/if}
