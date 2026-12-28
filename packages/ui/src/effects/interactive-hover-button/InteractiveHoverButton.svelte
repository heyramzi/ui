<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import type { Snippet } from "svelte";
	import { ArrowRight } from "phosphor-svelte";
	import { Button, type ButtonProps } from "#src/ui/button/index.js";

	// =========================
	// TYPES
	// =========================
	interface Props extends Omit<ButtonProps, "variant" | "size" | "icon" | "children"> {
		href?: string;
		/** `submit` posts the form the button sits in. */
		type?: "button" | "submit";
		disabled?: boolean;
		/** Working: clicks do nothing, and a spinner takes the label's place. */
		loading?: boolean;
		/** `sm` is 40px for a condensed bar; under a thumb both are 44px. */
		size?: "default" | "sm";
		tone?: "ink" | "coral";
		beam?: boolean;
		dot?: boolean;
		class?: string;
		onclick?: (event: MouseEvent) => void;
		children: Snippet;
	}

	// =========================
	// PROPS
	// =========================
	let {
		size = "default",
		tone = "ink",
		beam = true,
		dot = true,
		class: className,
		children,
		...rest
	}: Props = $props();
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<Button
	size="lg"
	class={[
		"cta-hover relative isolate gap-2 overflow-hidden border-0 px-6 font-semibold shadow-none any-pointer-coarse:px-6",
		"bg-(--cta-fill) text-(color:--cta-text) hover:bg-(--cta-fill) [a]:hover:bg-(--cta-fill)",
		size === "sm" ? "h-10 text-(length:--text-control)" : "h-11",
		tone === "coral" && "cta-hover--coral",
		beam && "cta-hover--beam",
		className,
	]}
	{...rest}
>
	{#if dot}
		<span class="cta-hover__dot"></span>
		<span class="cta-hover__label">{@render children()}</span>
		<span class="cta-hover__reveal" aria-hidden="true">
			{@render children()}
			<ArrowRight aria-hidden="true" weight="bold" />
		</span>
	{:else}
		{@render children()}
		<ArrowRight aria-hidden="true" class="cta-hover__arrow" weight="bold" />
	{/if}
</Button>

<!-- =========================== -->
<!-- STYLE -->
<!-- =========================== -->
<style>
	@layer theme, base, components, utilities;

	@layer components {
		/* `--cta-on` is 0 at rest and 1 under a pointer or the keyboard's focus. Every part below
		   reads it, so the two always look the same. */
		:global(.cta-hover) {
			--cta-on: 0;
			--cta-text: var(--color-background);
			--cta-ground: var(--color-foreground);
			--cta-shade: var(--color-background);
			/* signal-600, not signal-400: the dot becomes the fill under a paper label, and paper on
			   signal-400 fails AA. It works in both themes. */
			--cta-dot: var(--color-signal-600);
			--cta-beam: var(--color-signal-400), var(--color-signal-200);
			--cta-travel: var(--distance-large);
			--cta-fill: color-mix(
				in oklab,
				var(--cta-ground),
				var(--cta-shade) calc(var(--cta-on) * 12%)
			);
		}

		/* An ink dot on coral, so hover turns the button black under a paper label. */
		:global(.cta-hover--coral) {
			--cta-text: var(--color-paper);
			--cta-ground: var(--color-signal-600);
			--cta-shade: var(--color-ink);
			--cta-dot: var(--color-ink);
			--cta-beam: var(--color-paper), var(--color-signal-200);
		}

		/* Only where a pointer hovers: on a phone a tap would leave it filled. */
		@media (hover: hover) and (pointer: fine) {
			:global(.cta-hover:hover:not([aria-disabled="true"])) {
				--cta-on: 1;
			}
		}

		:global(.cta-hover:focus-visible:not([aria-disabled="true"])) {
			--cta-on: 1;
		}

		/* The beam is a turning circle behind the fill, seen only in the 1.5px the fill leaves. */
		:global(.cta-hover--beam::before) {
			content: "";
			position: absolute;
			z-index: -1;
			top: 50%;
			left: 50%;
			width: max(200%, 150px);
			aspect-ratio: 1;
			border-radius: 50%;
			background: conic-gradient(transparent 220deg, var(--cta-beam), transparent);
			opacity: calc(1 - var(--cta-on));
			translate: -50% -50%;
			animation: cta-beam 5s linear infinite;
			pointer-events: none;
			transition: opacity var(--duration-fast) var(--ease-smooth-out);
		}

		:global(.cta-hover--beam::after) {
			content: "";
			position: absolute;
			z-index: -1;
			inset: 1.5px;
			border-radius: calc(var(--radius-lg) - 1.5px);
			background: var(--cta-fill);
			pointer-events: none;
			transition: background-color var(--duration-quick) var(--ease-smooth-out);
		}

		/* A light turning round a button that does nothing asks for a click. */
		:global(.cta-hover--beam:is(:disabled, [aria-disabled="true"])::before) {
			display: none;
		}

		.cta-hover__dot {
			flex-shrink: 0;
			width: 8px;
			height: 8px;
			border-radius: 50%;
			background: var(--cta-dot);
			transform: scale(calc(1 + var(--cta-on) * 99));
			/* It starts slow. On an ease-out the dot covered the button in one frame, so nobody saw
			   it grow. */
			transition: transform var(--duration-fast) var(--ease-in-out);
		}

		.cta-hover__label {
			opacity: calc(1 - var(--cta-on));
			transform: translateX(calc(var(--cta-on) * var(--cta-travel)));
			/* Gone early, or the 2 labels read as one smudge where they cross. */
			transition:
				opacity var(--duration-micro) var(--ease-smooth-out),
				transform var(--duration-fast) var(--ease-smooth-out);
		}

		.cta-hover__reveal {
			position: absolute;
			inset: 0;
			display: flex;
			align-items: center;
			justify-content: center;
			gap: inherit;
			color: var(--color-paper);
			opacity: var(--cta-on);
			transform: translateX(calc((1 - var(--cta-on)) * var(--cta-travel)));
			pointer-events: none;
			transition:
				opacity var(--duration-fast) var(--ease-smooth-out),
				transform var(--duration-fast) var(--ease-smooth-out);
		}

		:global(.cta-hover__arrow) {
			transform: translateX(calc(var(--cta-on) * var(--distance-micro)));
			transition: transform var(--duration-fast) var(--ease-smooth-out);
		}

		/* The beam goes, and the fill and the label swap in place. */
		@media (prefers-reduced-motion: reduce) {
			:global(.cta-hover) {
				--cta-travel: 0px;
			}

			:global(.cta-hover--beam::before) {
				display: none;
			}

			.cta-hover__dot,
			:global(.cta-hover__arrow) {
				transition: none;
			}

			:global(.cta-hover__arrow) {
				transform: none;
			}
		}
	}

	@keyframes cta-beam {
		to {
			rotate: 1turn;
		}
	}
</style>
