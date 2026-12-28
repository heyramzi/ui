<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import type { Snippet } from "svelte";
	import { workLooks } from "#src/components/work-parts/looks.js";
	import { cn } from "#src/lib/utils.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		// The scroller under `RailHead`. `min-h-0` makes a flex child scroll instead
		// of growing its parent, and it's the line hand-rolled rails forgot.
		children: Snippet;
		class?: string;
	}

	// =========================
	// PROPS
	// =========================
	let { children, class: className }: Props = $props();
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<!-- The scroller sits inside the padding and takes the row's corners, so a row scrolled flush
     to the rail's foot keeps its round edge instead of being cut by the rail's own. 3px here
     plus the row's 1px makes the 4px between a radius-lg row and the radius-xl rail (rule 14). -->
<div class={cn("flex min-h-0 flex-1 flex-col p-0.75", workLooks.railWell)}>
	<!-- Rows fade out under the head once the list scrolls, in place of a line. Off beside a sticky
	     group head, which the mask would fade too, and where the browser can't tell it scrolled. -->
	<div
		class={cn(
			"min-h-0 flex-1 overflow-y-auto",
			"supports-[animation-timeline:scroll()]:not-has-[.sticky]:scroll-fade-t scroll-fade-t-3",
			workLooks.row,
			className,
		)}
	>
		{@render children()}
	</div>
</div>
