<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import "#src/effects/reveal/reveal.css";
	import { cn } from "#src/lib/utils.js";
	import { revealOnScroll } from "#src/effects/reveal/observe.js";
	import type { RevealPer, RevealPreset } from "#src/effects/reveal/types.js";

	// =========================
	// TYPES
	// =========================
	interface TextEffectProps {
		/** The line to reveal. Plain text only. */
		text: string;
		/** What arrives one at a time. Default `word`. */
		per?: RevealPer;
		/** Tag to render. Default `p`. */
		as?: string;
		class?: string;
		/** How each word or letter arrives. Default `fade`. */
		preset?: RevealPreset;
		/** Wait before the first one starts, in ms. */
		delay?: number;
	}

	// =========================
	// CONSTANTS
	// =========================
	const STAGGER: Record<RevealPer, number> = { char: 25, word: 40 };

	// =========================
	// PROPS
	// =========================
	let {
		text,
		per = "word",
		as = "p",
		class: className,
		preset = "fade",
		delay,
	}: TextEffectProps = $props();

	// =========================
	// DERIVED
	// =========================
	// The capturing split keeps the spaces as their own pieces. They stay plain text, so a line
	// wraps and centres the way it would without the effect.
	let pieces = $derived.by(() => {
		let i = 0;
		return text
			.split(/(\s+)/)
			.filter(Boolean)
			.map((piece) => ({
				piece,
				units: piece.trim()
					? (per === "char" ? Array.from(piece) : [piece]).map((unit) => ({ unit, i: i++ }))
					: null,
			}));
	});
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<svelte:element
	this={as}
	class={cn("hr-reveal", className)}
	style:--hr-reveal-delay={delay === undefined ? undefined : `${delay}ms`}
	style:--hr-reveal-stagger={`${STAGGER[per]}ms`}
	data-preset={preset}
	{@attach revealOnScroll}
>
	<!-- The pieces are for the eye. A screen reader gets the whole line once. -->
	<span class="hr-reveal__sr">{text}</span>
	<span aria-hidden="true">
		{#each pieces as { piece, units }, p (p)}{#if units}<span class="hr-reveal__word">
					{#each units as { unit, i } (i)}<span
							class="hr-reveal__unit hr-reveal__item"
							style:--i={i}
						>
							{unit}
						</span>{/each}
				</span>{:else}{piece}{/if}{/each}
	</span>
</svelte:element>
