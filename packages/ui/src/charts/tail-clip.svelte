<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import { getChartContext } from "layerchart";
	import { plotX } from "#src/charts/plot-x.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		/** Clips a full-length line to `url(#id-solid)` before the row and `url(#id-tail)` after it. */
		id: string;
		/** The row the dashed tail starts at. */
		from: unknown;
		/** Headroom around the plot so a thick stroke is not cut. */
		bleed?: number;
	}

	// =========================
	// PROPS
	// =========================
	let { id, from, bleed = 6 }: Props = $props();

	const ctx = getChartContext();

	// =========================
	// DERIVED
	// =========================
	const split = $derived(plotX(ctx, from));
	const height = $derived(Math.max(0, ctx.height + bleed * 2));
</script>

<!-- =========================== -->
<!-- TAIL CLIP -->
<!-- =========================== -->
<defs>
	<clipPath id="{id}-solid">
		<rect x={-bleed} y={-bleed} width={Math.max(0, split + bleed)} {height} />
	</clipPath>
	<clipPath id="{id}-tail">
		<rect x={split} y={-bleed} width={Math.max(0, ctx.width + bleed - split)} {height} />
	</clipPath>
</defs>
