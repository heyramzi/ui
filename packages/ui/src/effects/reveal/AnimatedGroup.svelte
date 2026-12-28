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
	interface AnimatedGroupProps {
		/** Each direct child arrives in turn. */
		children: Snippet;
		/** Tag to render. Default `div`. */
		as?: string;
		class?: string;
		/** How each child arrives. Default `fade`. */
		preset?: RevealPreset;
		/** Wait before the first child starts, in ms. */
		delay?: number;
		/** Gap between two children, in ms. Defaults to `--duration-stagger`. */
		stagger?: number;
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
		stagger,
	}: AnimatedGroupProps = $props();
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<svelte:element
	this={as}
	class={cn("hr-reveal hr-reveal--group", className)}
	style:--hr-reveal-delay={delay === undefined ? undefined : `${delay}ms`}
	style:--hr-reveal-stagger={stagger === undefined ? undefined : `${stagger}ms`}
	data-preset={preset}
	{@attach revealOnScroll}
>
	{@render children()}
</svelte:element>
