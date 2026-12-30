<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import { useSvelteFlowStore } from "@xyflow/svelte";
	import type { SnapGuide } from "#src/canvas/headless/snap-guides.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		guides: SnapGuide[];
		/** Canvas zoom, so the line and its halo keep one size on screen. */
		zoom: number;
	}

	// =========================
	// PROPS
	// =========================
	let { guides, zoom }: Props = $props();

	// =========================
	// STATE
	// =========================
	const store = useSvelteFlowStore();

	// =========================
	// DERIVED
	// =========================
	let scale = $derived(Math.max(zoom, 0.05));

	// =========================
	// FUNCTIONS
	// =========================
	// The box is laid out in screen pixels and scaled back, because the browser rounds a box to whole
	// pixels before the zoom: a line 0.5 wide came out 2 pixels thick at 200%.
	function place({ axis, position, start, end }: SnapGuide) {
		const { x, y } = store.viewport;
		// Half a pixel back, so the line's middle is the closest it can be to the edge it marks.
		const line = axis === "x" ? position * scale + x - 0.5 : position * scale + y - 0.5;
		const from = start * scale + (axis === "x" ? y : x);
		const left = (Math.round(axis === "x" ? line : from) - x) / scale;
		const top = (Math.round(axis === "x" ? from : line) - y) / scale;
		return `translate(${left}px, ${top}px) scale(${1 / scale})`;
	}
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->

<!-- The line that justified the pull. It spans every card it lines up with, so
     the operator reads the relationship and not just a stray rule. -->
{#each guides as guide (guide.axis + ":" + guide.position)}
	<div
		class="snap-guide pointer-events-none absolute top-0 left-0 origin-top-left"
		style:width={guide.axis === "x" ? "1px" : `${(guide.end - guide.start) * scale}px`}
		style:height={guide.axis === "y" ? "1px" : `${(guide.end - guide.start) * scale}px`}
		style:transform={place(guide)}
	></div>
{/each}

<!-- =========================== -->
<!-- STYLE -->
<!-- =========================== -->
<style>
	@layer theme, base, components, utilities;

	@layer components {
		/* One screen pixel is the right weight for a guide and too little to catch
		   the eye on an ink canvas, so the line carries its own halo. */
		.snap-guide {
			background: var(--cv-chrome-ring, #4a4ad8);
			box-shadow: 0 0 6px 1px color-mix(in oklch, var(--cv-chrome-ring, #4a4ad8) 55%, transparent);
			animation: snap-guide-in var(--duration-micro, 100ms) var(--ease-smooth-out, ease-out) both;
		}

		@media (prefers-reduced-motion: reduce) {
			.snap-guide {
				animation-duration: 1ms;
			}
		}
	}

	@keyframes snap-guide-in {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
</style>
