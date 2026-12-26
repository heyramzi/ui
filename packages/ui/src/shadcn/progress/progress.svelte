<script lang="ts">
	import { Progress as ProgressPrimitive } from "bits-ui";
	import { fade } from "svelte/transition";
	import { durationMs } from "#src/lib/motion.js";
	import { cn, type WithoutChildrenOrChild } from "#src/lib/utils.js";
	import { progressToneClass } from "#src/shadcn/progress/tone.js";
	import type { Tone } from "#src/lib/tone.js";

	let {
		ref = $bindable(null),
		class: className,
		max = 100,
		value,
		tone,
		size = "default",
		...restProps
	}: WithoutChildrenOrChild<ProgressPrimitive.RootProps> & {
		/** How much is done. `null` is work with no known end: the bar sweeps. */
		value?: number | null;
		/** The fill's colour on the severity scale. Left out, the primary colour. */
		tone?: Tone;
		/** The bar's height: `sm` is 4px, `default` is 6px, `lg` is 8px. */
		size?: "sm" | "default" | "lg";
	} = $props();

	const HEIGHT = { sm: "h-1", default: "h-1.5", lg: "h-2" };

	const unknown = $derived(value === null);

	// WHY clamped: a value past max drew a positive translateX and the fill left its track.
	let pct = $derived.by(() => {
		const top = max && max > 0 ? max : 1;
		const raw = (100 * (value ?? 0)) / top;
		return Number.isFinite(raw) ? Math.min(100, Math.max(0, raw)) : 0;
	});
</script>

<ProgressPrimitive.Root
	bind:ref
	data-slot="progress"
	class={cn(
		// A foreground wash, because `bg-muted` (L 0.94) vanished on the 0.945 canvas.
		"bg-foreground/8 rounded-full relative flex w-full items-center overflow-x-hidden",
		HEIGHT[size],
		className,
	)}
	{value}
	{max}
	{...restProps}
>
	<div
		data-slot="progress-indicator"
		class={cn("fill", progressToneClass(tone))}
		data-unknown={unknown || undefined}
		style="transform: translateX(-{100 - pct}%)"
	></div>
	{#if unknown}
		<div
			data-slot="progress-sweep"
			class={cn("sweep", progressToneClass(tone))}
			transition:fade={{ duration: durationMs("quick") }}
		></div>
	{/if}
</ProgressPrimitive.Root>

<style>
	@layer theme, base, components, utilities;

	@layer components {
		.fill {
			flex: 1;
			width: 100%;
			height: 100%;
			border-radius: inherit;
			transition:
				opacity var(--duration-quick) var(--ease-smooth-out),
				transform var(--duration-slow) var(--ease-smooth-out);
		}

		/* Going unknown, the fill fades where it stands and only then parks at 0. */
		.fill[data-unknown] {
			opacity: 0;
			transition:
				opacity var(--duration-quick) var(--ease-smooth-out),
				transform 0s var(--duration-quick);
		}

		.sweep {
			position: absolute;
			inset-block: 0;
			left: 0;
			width: 40%;
			border-radius: inherit;
			animation: progress-sweep calc(var(--duration-loop) * 3) var(--ease-linear) infinite;
		}

		@media (prefers-reduced-motion: reduce) {
			.fill,
			.fill[data-unknown] {
				transition: opacity var(--duration-quick) var(--ease-smooth-out);
			}

			/* Centred, so it can't read as a share done, and breathing in place. `!important`
			   in a layer outranks the kit's reduced-motion floor in tokens/base.css. */
			.sweep {
				left: 30%;
				animation: progress-breathe calc(var(--duration-loop) * 4) var(--ease-linear) infinite !important;
			}
		}
	}

	@keyframes progress-sweep {
		from {
			transform: translateX(-100%);
		}
		to {
			transform: translateX(250%);
		}
	}

	@keyframes progress-breathe {
		50% {
			opacity: 0.35;
		}
	}
</style>
