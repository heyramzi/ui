<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import type { Snippet } from "svelte";
	import { cn } from "#src/lib/utils.js";
	import {
		segmentedTrackClass,
		type SegmentedVariant,
	} from "#src/components/segmented/segmented.js";
	import { slidingPill } from "#src/lib/sliding-pill.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		/** Fill the row rather than sit at its natural width. */
		fill?: boolean;
		/** `pill`, a grey track with a white thumb that slides, or `underline`, a travelling rule. */
		variant?: SegmentedVariant;
		class?: string;
		children: Snippet;
		/**
		 * A last segment that isn't an item: today the overflow trigger. It's inside
		 * the track but outside the ARIA container, so a `tablist` owns only tabs.
		 */
		after?: Snippet;
		// What the ARIA shapes differ by: `role`/`aria-label` for the filter, nothing
		// for the nav (its <nav> has it), bits-ui's wiring for tabs.
		[key: string]: unknown;
	}

	// =========================
	// PROPS
	// =========================
	let {
		fill = false,
		variant = "pill",
		class: className,
		children,
		after,
		...rest
	}: Props = $props();
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<!-- WHY its own component: the active segment is a travelling pill, and the
     pill needs one element inside the track that no caller can forget. -->
<div
	{...rest}
	data-variant={variant}
	class={cn("track relative", segmentedTrackClass({ variant, fill }), className)}
>
	<!-- Renders at zero width until the attachment measures, so a server-rendered
	     strip shows the segment's own background and never an empty pill. -->
	<span class="pill" aria-hidden="true" {@attach slidingPill}></span>
	{@render children()}
	{@render after?.()}
</div>

<!-- =========================== -->
<!-- STYLES -->
<!-- =========================== -->
<style>
	@layer theme, base, components, utilities;

	@layer components {
		/* The label's colour lands with the pill, on the same fast step. */
		.track :global(.ui-segment) {
			transition:
				color var(--duration-fast) var(--ease-smooth-out),
				transform var(--duration-micro) var(--ease-smooth-out);
		}

		.pill {
			position: absolute;
			top: 3px;
			bottom: 3px;
			left: 0;
			z-index: 0;
			width: 0;
			opacity: 0;
			/* The white thumb on the grey track, the same one Tabs slides. Concentric: the track's
			   control radius less its 3px inset. */
			border-radius: calc(var(--radius-lg) - 3px);
			background-color: var(--color-card);
			box-shadow: var(--elev-btn);
			transform: translateX(0);
			/* transitions-dev `16-tabs-sliding`: the fast step, 250ms. */
			transition:
				transform var(--duration-fast) var(--ease-smooth-out),
				width var(--duration-fast) var(--ease-smooth-out),
				opacity var(--duration-quick) var(--ease-smooth-out);
			will-change: transform;
			pointer-events: none;
		}

		/* Before the attachment measures, the active segment draws the pill itself,
		   so a server-rendered strip is right before any JS arrives. */
		.track:not([data-pill="on"])
			:global(
				:is([data-state="active"], [aria-current="page"], [aria-pressed="true"], [data-state="on"])
			) {
			background-color: var(--color-card);
			box-shadow: var(--elev-btn);
		}

		/* On dark the card is the darker surface, so the thumb lifts toward the text instead. */
		:global(.dark) .pill,
		:global(.dark)
			.track:not([data-pill="on"])
			:global(
				:is([data-state="active"], [aria-current="page"], [aria-pressed="true"], [data-state="on"])
			) {
			background-color: color-mix(in oklch, var(--color-foreground) 14%, var(--color-card));
		}

		/* The underline: the pill becomes a 2px rule on the hairline. `--segmented-rule` lets a
		   brand colour it from a class. */
		.track[data-variant="underline"] .pill {
			top: auto;
			bottom: -1px;
			height: 2px;
			border-radius: 1px;
			background-color: var(--segmented-rule, var(--color-foreground));
			box-shadow: none;
		}

		.track[data-variant="underline"]:not([data-pill="on"])
			:global(
				:is([data-state="active"], [aria-current="page"], [aria-pressed="true"], [data-state="on"])
			) {
			background-color: transparent;
			box-shadow: none;
		}

		/* The same rule before the pill has measured. */
		.track[data-variant="underline"]:not([data-pill="on"])
			:global(
				:is(
					[data-state="active"],
					[aria-current="page"],
					[aria-pressed="true"],
					[data-state="on"]
				)::before
			) {
			content: "";
			position: absolute;
			inset-inline: 0;
			bottom: -1px;
			height: 2px;
			border-radius: 1px;
			background-color: var(--segmented-rule, var(--color-foreground));
		}

		/* High contrast mode drops every fill and shadow, so no segment looked picked. The pill and
		   the rule take the system's own highlight, and so does the word on the pill. */
		@media (forced-colors: active) {
			/* `.track` first, or a dark app's own pill colour wins and the word on it can't be read. */
			.track .pill,
			.track[data-variant="underline"] .pill,
			.track[data-variant="underline"]:not([data-pill="on"]) :global(.ui-segment::before) {
				forced-color-adjust: none;
				background-color: Highlight;
			}

			/* The hairline goes full black here, so 2px of colour on it was hard to find. */
			.track[data-variant="underline"] .pill {
				height: 4px;
			}

			.track[data-variant="pill"]
				:global(
					:is(
						[data-state="active"],
						[aria-current="page"],
						[aria-pressed="true"],
						[data-state="on"]
					)
				) {
				forced-color-adjust: none;
				color: HighlightText !important;
				outline-color: HighlightText !important;
			}

			.track[data-variant="pill"]
				:global(
					:is(
							[data-state="active"],
							[aria-current="page"],
							[aria-pressed="true"],
							[data-state="on"]
						)
						*
				) {
				color: HighlightText !important;
			}

			.track[data-variant="pill"]:not([data-pill="on"])
				:global(
					:is(
						[data-state="active"],
						[aria-current="page"],
						[aria-pressed="true"],
						[data-state="on"]
					)
				) {
				background-color: Highlight;
			}
		}

		@media (prefers-reduced-motion: reduce) {
			.pill {
				transition: opacity var(--duration-quick) var(--ease-smooth-out);
			}

			.track :global(.ui-segment) {
				transition: color var(--duration-fast) var(--ease-smooth-out);
			}
		}
	}
</style>
