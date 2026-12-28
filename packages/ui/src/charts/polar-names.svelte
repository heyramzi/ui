<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import { POLAR_LINE, type PolarLabel } from "#src/charts/polar.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		labels: PolarLabel[];
		/** The point whose name stands out. */
		active: number | null;
		/** The value under each name, to tell it from the name when there was room for it. */
		values?: string[];
	}

	// =========================
	// PROPS
	// =========================
	let { labels, active, values }: Props = $props();

	// =========================
	// FUNCTIONS
	// =========================
	const isValue = (label: PolarLabel, at: number) =>
		at > 0 && at === label.lines.length - 1 && label.lines[at] === values?.[label.i];
</script>

<!-- =========================== -->
<!-- POLAR NAMES -->
<!-- =========================== -->
{#each labels as label (label.i)}
	{#each label.lines as line, at (at)}
		<text
			class={[
				"hr-polar-label",
				{ active: active === label.i, "hr-polar-value": isValue(label, at) },
			]}
			x={label.x}
			y={label.y + at * POLAR_LINE}
			text-anchor={label.anchor}
		>
			{line}
		</text>
	{/each}
{/each}
