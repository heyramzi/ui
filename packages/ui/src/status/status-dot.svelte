<script lang="ts">
	import { cn } from "#src/lib/utils.js";
	import { TONE_COLOR } from "#src/lib/tone.js";
	import { changedSinceArrival } from "#src/status/changed.svelte.js";
	import type { StatusDotVariant, Statuses } from "#src/status/status-types.js";

	interface Props {
		/** A registry from `defineStatuses`. Resolves color, variant and progress. */
		statuses?: Statuses;
		status?: string;
		/** Explicit color, overrides the registry and tone. */
		color?: string;
		variant?: StatusDotVariant;
		progress?: number;
		size?: number;
		/** Draws the new shape in when the status changes. It never moves on arrival. */
		animate?: boolean;
		class?: string;
	}

	let {
		statuses,
		status,
		color,
		variant,
		progress,
		size = 14,
		animate = true,
		class: className,
	}: Props = $props();

	const INNER_R = 2;
	const INNER_CIRC = 2 * Math.PI * INNER_R;

	function clamp01(n: number): number {
		return Math.max(0, Math.min(1, n));
	}

	let resolvedColor = $derived(
		color ??
			(statuses && status ? statuses.color(status) : undefined) ??
			(statuses && status ? TONE_COLOR[statuses.tone(status)] : undefined) ??
			TONE_COLOR.neutral,
	);
	let resolvedVariant = $derived(
		variant ?? (statuses && status ? statuses.variant(status) : "open"),
	);
	let resolvedProgress = $derived(
		progress ?? (statuses && status ? statuses.progress(status) : undefined),
	);
	let fraction = $derived(
		resolvedVariant === "progress" && typeof resolvedProgress === "number"
			? clamp01(resolvedProgress)
			: undefined,
	);
	let dasharray = $derived(
		fraction != null ? `${INNER_CIRC * fraction} ${INNER_CIRC * (1 - fraction)}` : undefined,
	);
	// Two shapes, so the block below swaps them. A ring that fills further or takes a new colour
	// stays the same circle and moves by transition.
	const changed = changedSinceArrival(() => resolvedVariant);
	let live = $derived(animate && changed.current);
</script>

<svg
	width={size}
	height={size}
	viewBox="0 0 14 14"
	fill="none"
	aria-hidden="true"
	class={cn("sd", !animate && "sd-still", className)}
>
	{#if resolvedVariant === "completed"}
		<circle cx="7" cy="7" r="6" fill={resolvedColor} class={["sd-disc", live && "sd-pop"]}></circle>
		<polyline
			points="4.5,7 6.5,9 9.5,5"
			class={["sd-mark", live && "sd-check"]}
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		></polyline>
	{:else if resolvedVariant === "lost"}
		<circle cx="7" cy="7" r="6" fill={resolvedColor} class={["sd-disc", live && "sd-pop"]}></circle>
		<g class="sd-mark" stroke-width="1.5" stroke-linecap="round">
			<line x1="5" y1="5" x2="9" y2="9" class={[live && "sd-cross"]}></line>
			<line x1="9" y1="5" x2="5" y2="9" class={[live && "sd-cross sd-cross-second"]}></line>
		</g>
	{:else if resolvedVariant === "filled"}
		<circle
			cx="7"
			cy="7"
			r="6"
			fill={resolvedColor}
			class={["sd-solid", live && "sd-pop"]}
		></circle>
	{:else}
		<circle
			cx="7"
			cy="7"
			r="5.5"
			stroke={resolvedColor}
			stroke-width="1.5"
			class={["sd-ring", resolvedVariant === "dashed" && "sd-dashed"]}
		></circle>
		{#if dasharray}
			<circle
				cx="7"
				cy="7"
				r={INNER_R}
				stroke={resolvedColor}
				stroke-width="4"
				stroke-dasharray={dasharray}
				transform="rotate(-90 7 7)"
				class={["sd-ring sd-slice", live && "sd-fill"]}
			></circle>
		{/if}
	{/if}
</svg>

<style>
	@layer theme, base, components, utilities;

	@layer components {
		.sd {
			flex-shrink: 0;
		}

		.sd circle {
			transition:
				fill var(--duration-quick) var(--ease-smooth-out),
				stroke var(--duration-quick) var(--ease-smooth-out),
				stroke-dasharray var(--duration-slow) var(--ease-smooth-out);
		}

		.sd-still circle {
			transition: none;
		}

		/* The tick and cross read as cut out of the disc, so they take the card's colour: white on a
		   dark theme's near-white disc left a plain blob. A host on another ground sets the mark. */
		.sd-mark {
			stroke: var(--status-dot-mark, var(--color-card, white));
		}

		/* 12 dashes that close evenly: 2 * PI * 5.5 = 34.56, cut into 12 periods of 2.88. */
		.sd-dashed {
			stroke-dasharray: 1.3 1.58;
		}

		.sd-fill {
			transform-origin: 7px 7px;
			animation: sd-fill-in var(--duration-slow) var(--ease-smooth-out) forwards;
		}

		.sd-pop {
			transform-origin: 7px 7px;
			animation: sd-pop-in var(--duration-medium) var(--ease-smooth-out) forwards;
		}

		.sd-check {
			stroke-dasharray: 12;
			stroke-dashoffset: 12;
			animation: sd-trace var(--duration-medium) var(--ease-smooth-out) var(--duration-quick)
				forwards;
		}

		.sd-cross {
			stroke-dasharray: 6;
			stroke-dashoffset: 6;
			animation: sd-trace calc(var(--duration-fast) / 2) var(--ease-smooth-out)
				var(--duration-quick) forwards;
		}

		.sd-cross-second {
			animation-delay: calc(var(--duration-quick) + var(--duration-fast) / 2);
		}

		/* High contrast mode leaves an SVG its own colours, so a dark dot vanished on a dark page.
		   The disc goes hollow there: with one colour, a mark cut out of it couldn't be seen. */
		@media (forced-colors: active) {
			.sd-solid {
				fill: currentColor;
			}

			.sd-disc {
				fill: none;
				stroke: currentColor;
				stroke-width: 1.5;
			}

			.sd-ring,
			.sd-mark {
				stroke: currentColor;
			}
		}

		@media (prefers-reduced-motion: reduce) {
			.sd circle {
				transition:
					fill var(--duration-quick) var(--ease-smooth-out),
					stroke var(--duration-quick) var(--ease-smooth-out);
			}

			.sd-fill,
			.sd-pop,
			.sd-check,
			.sd-cross {
				animation: none;
			}
			.sd-check,
			.sd-cross {
				stroke-dashoffset: 0;
			}
		}
	}

	@keyframes sd-fill-in {
		from {
			transform: rotate(-90deg) scale(0.4);
			opacity: 0;
		}
		to {
			transform: rotate(-90deg) scale(1);
			opacity: 1;
		}
	}

	@keyframes sd-pop-in {
		from {
			transform: scale(0.4);
			opacity: 0;
		}
		to {
			transform: scale(1);
			opacity: 1;
		}
	}

	@keyframes sd-trace {
		to {
			stroke-dashoffset: 0;
		}
	}
</style>
