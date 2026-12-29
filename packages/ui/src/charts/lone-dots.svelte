<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import { Points } from "layerchart";
	import { lonePoints } from "#src/charts/stack.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		/** The rows the line is drawn from. */
		data: Record<string, unknown>[];
		/** The key the line is drawn from. */
		y: string;
		color: string;
	}

	// =========================
	// PROPS
	// =========================
	let { data, y, color }: Props = $props();

	// =========================
	// DERIVED
	// =========================
	const alone = $derived(lonePoints(data, y));
</script>

<!-- =========================== -->
<!-- LONE DOTS -->
<!-- =========================== -->
<!-- WHY: a line needs two points, so a value with none beside it drew nothing at all. -->
{#if alone.length > 0}
	<Points data={alone} {y} r={3} fill={color} />
{/if}
