<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import "#src/charts/zero-line.css";
	import { getChartContext } from "layerchart";

	// =========================
	// PROPS
	// =========================
	/** `horizontal` is for a chart whose values run left to right. */
	let { horizontal = false }: { horizontal?: boolean } = $props();

	const ctx = getChartContext();

	// =========================
	// DERIVED
	// =========================
	const valueScale = $derived(horizontal ? ctx.xScale : ctx.yScale);
	const under = $derived(Number(valueScale.domain()[0]) < 0);
	const at = $derived(Number(valueScale(0)));
</script>

<!-- =========================== -->
<!-- ZERO LINE -->
<!-- =========================== -->
{#if under}
	<line
		class="hr-chart-zero"
		x1={horizontal ? at : 0}
		x2={horizontal ? at : ctx.width}
		y1={horizontal ? 0 : at}
		y2={horizontal ? ctx.height : at}
	/>
{/if}
