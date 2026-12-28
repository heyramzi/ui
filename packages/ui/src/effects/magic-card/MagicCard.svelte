<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import "#src/effects/magic-card/MagicCard.css";
	import { cn } from "#src/lib/utils.js";
	import type { Snippet } from "svelte";

	// =========================
	// TYPES
	// =========================
	interface Props {
		children: Snippet;
		class?: string;
		/** Classes for the padded box around the children. */
		contentClass?: string;
	}

	// =========================
	// PROPS
	// =========================
	let { children, class: className, contentClass }: Props = $props();

	// =========================
	// FUNCTIONS
	// =========================
	function handlePointerMove(event: PointerEvent) {
		const card = event.currentTarget as HTMLElement;
		const rect = card.getBoundingClientRect();
		card.style.setProperty("--magic-card-x", `${event.clientX - rect.left}px`);
		card.style.setProperty("--magic-card-y", `${event.clientY - rect.top}px`);
	}
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<div
	role="presentation"
	onpointermove={handlePointerMove}
	class={cn(
		"magic-card relative overflow-hidden rounded-lg border border-border bg-card/85 shadow-xs backdrop-blur-md [--magic-card-strength:6%] dark:bg-card/70 dark:[--magic-card-strength:10%]",
		className,
	)}
>
	<div class="magic-card__glow" aria-hidden="true"></div>
	<div class={cn("relative z-[1] p-6", contentClass)}>
		{@render children()}
	</div>
</div>
