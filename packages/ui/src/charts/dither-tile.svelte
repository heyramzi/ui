<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import { DITHER_CELL, ditherFieldPath } from "#src/charts/dither.js";
	import { FILL_TINT } from "#src/charts/fills.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		/** Pattern id. Paint with `fill="url(#id)"`. */
		id: string;
		color: string;
		x?: number;
		y?: number;
		width: number;
		height: number;
		cell?: number;
		/** Density from 0 to 1 at a point, measured from the tile's own corner. */
		density: (x: number, y: number) => number;
	}

	// =========================
	// PROPS
	// =========================
	let { id, color, x = 0, y = 0, width, height, cell = DITHER_CELL, density }: Props = $props();
</script>

<!-- =========================== -->
<!-- DITHER TILE -->
<!-- =========================== -->
<defs>
	<pattern {id} patternUnits="userSpaceOnUse" {x} {y} {width} {height}>
		<rect {width} {height} style:fill={color} fill-opacity={FILL_TINT} />
		<path
			d={ditherFieldPath({ width, height, cell, density })}
			style:fill={color}
			shape-rendering="crispEdges"
		/>
	</pattern>
</defs>
