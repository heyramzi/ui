<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import type { Tile } from "#src/charts/fills.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		/** Pattern id. Paint with `fill="url(#id)"`. */
		id: string;
		tile: Tile;
		color: string;
		/** Opacity of the solid colour under the pattern. */
		tint?: number;
		/** Undoes a rotation the shape sits under, so the pattern stays upright. */
		transform?: string;
	}

	// =========================
	// PROPS
	// =========================
	let { id, tile, color, tint = 0, transform }: Props = $props();
</script>

<!-- =========================== -->
<!-- PATTERN TILE -->
<!-- =========================== -->
<defs>
	<pattern
		{id}
		patternUnits="userSpaceOnUse"
		patternTransform={transform}
		width={tile.size}
		height={tile.size}
	>
		{#if tint > 0}
			<rect width={tile.size} height={tile.size} style:fill={color} fill-opacity={tint} />
		{/if}
		{#if "stroke" in tile}
			<path d={tile.stroke} fill="none" style:stroke={color} />
		{:else}
			<path d={tile.shape} style:fill={color} />
		{/if}
	</pattern>
</defs>
