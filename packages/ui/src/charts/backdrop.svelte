<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import { getChartContext } from "layerchart";
	import { BACKDROP_TILES, type ChartBackdrop } from "#src/charts/fills.js";
	import PatternTile from "#src/charts/pattern-tile.svelte";

	// =========================
	// TYPES
	// =========================
	interface Props {
		pattern: ChartBackdrop;
	}

	// =========================
	// PROPS
	// =========================
	let { pattern }: Props = $props();

	const uid = $props.id();
	const ctx = getChartContext();
	const FADE = 0.12;
	const SIDES = [
		{ id: `hr-backdrop-x-${uid}`, x2: 1, y2: 0 },
		{ id: `hr-backdrop-y-${uid}`, x2: 0, y2: 1 },
	];
</script>

<!-- =========================== -->
<!-- BACKDROP -->
<!-- =========================== -->
<PatternTile id="hr-backdrop-{uid}" tile={BACKDROP_TILES[pattern]} color="var(--chart-grid)" />
<defs>
	{#each SIDES as side (side.id)}
		<linearGradient id="{side.id}-ramp" x1="0" y1="0" x2={side.x2} y2={side.y2}>
			<stop offset="0" stop-color="#fff" stop-opacity="0" />
			<stop offset={FADE} stop-color="#fff" />
			<stop offset={1 - FADE} stop-color="#fff" />
			<stop offset="1" stop-color="#fff" stop-opacity="0" />
		</linearGradient>
		<mask id={side.id} maskContentUnits="objectBoundingBox">
			<rect width="1" height="1" fill="url(#{side.id}-ramp)" />
		</mask>
	{/each}
</defs>
<!-- Two masks, one per axis: together they fade all four sides. -->
<g class="hr-backdrop" mask="url(#{SIDES[0].id})">
	<rect
		width={Math.max(0, ctx.width)}
		height={Math.max(0, ctx.height)}
		fill="url(#hr-backdrop-{uid})"
		mask="url(#{SIDES[1].id})"
	/>
</g>
