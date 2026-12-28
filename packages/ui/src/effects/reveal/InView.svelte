<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import "#src/effects/reveal/reveal.css";
	import { cn } from "#src/lib/utils.js";
	import type { Snippet } from "svelte";
	import { revealOnScroll } from "#src/effects/reveal/observe.js";
	import type { RevealPreset } from "#src/effects/reveal/types.js";

	// =========================
	// TYPES
	// =========================
	interface InViewProps {
		children: Snippet;
		/** Tag to render. Default `div`. */
		as?: string;
		class?: string;
		/** How it arrives. Default `fade`. */
		preset?: RevealPreset;
		/** Wait before it starts, in ms. */
		delay?: number;
		/** Each direct child arrives in turn. A number sets the gap between two, in ms. */
		stagger?: boolean | number;
	}

	// =========================
	// PROPS
	// =========================
	let {
		children,
		as = "div",
		class: className,
		preset = "fade",
		delay,
		stagger = false,
	}: InViewProps = $props();
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<svelte:element
	this={as}
	class={cn("hr-reveal", stagger === false ? "hr-reveal__item" : "hr-reveal--group", className)}
	style:--hr-reveal-delay={delay === undefined ? undefined : `${delay}ms`}
	style:--hr-reveal-stagger={typeof stagger === "number" ? `${stagger}ms` : undefined}
	data-preset={preset}
	{@attach revealOnScroll}
>
	{@render children()}
</svelte:element>
