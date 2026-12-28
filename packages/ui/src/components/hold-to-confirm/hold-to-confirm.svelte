<script lang="ts">
	// ========================= IMPORTS
	import { cn } from "#src/lib/utils.js";
	import LiveRegion from "#src/lib/live-region.svelte";
	import {
		Button,
		type ButtonProps,
		type ButtonSize,
		type ButtonVariant,
	} from "#src/ui/button/index.js";
	import type { Snippet } from "svelte";
	import type { HTMLButtonAttributes } from "svelte/elements";

	// ========================= TYPES
	interface Props extends Omit<HTMLButtonAttributes, "class"> {
		duration?: number;
		onConfirm: () => void;
		disabled?: boolean;
		/** The Button variant it wears. `null` draws none, for a full-width menu row that brings its own classes. */
		variant?: ButtonVariant | null;
		size?: ButtonSize;
		/** Square, for a glyph with no label. Mirrors `Button`. */
		icon?: boolean;
		class?: string;
		idle: Snippet;
		holding: Snippet;
		/** Read out when a screen reader's activate arms the button. Translate at the call site. */
		confirmPrompt?: string;
	}

	// A screen reader's activate can't hold, so its first click arms and a second one inside this window confirms.
	const ARM_MS = 5000;

	// ========================= PROPS
	let {
		duration = 800,
		onConfirm,
		disabled = false,
		variant = "destructive",
		size = "default",
		icon = false,
		class: className = "",
		idle,
		holding,
		confirmPrompt = "Press again to confirm",
		...restProps
	}: Props = $props();

	// ========================= STATE
	let progress = $state(0);
	let isHolding = $state(false);
	let rafId: number | null = null;
	let startTime: number | null = null;
	// Where the fill stood when this hold began: above 0 when the last one was still draining.
	let from = 0;
	let fill = $state<HTMLElement | null>(null);
	let armed = $state(false);
	let armTimer: ReturnType<typeof setTimeout> | null = null;

	// A menu that closes mid-hold takes the button away, and its clock went on to confirm.
	$effect(() => () => {
		cancelHold();
		disarm();
	});

	// ========================= FUNCTIONS
	function startHold() {
		if (disabled || isHolding) return;
		// The hold still takes its full duration from here, so quick taps never add up to a confirm.
		const bare = fill ? Number.parseFloat(getComputedStyle(fill).clipPath.split(" ")[1]) : 100;
		from = Number.isNaN(bare) ? 0 : 1 - bare / 100;
		isHolding = true;
		startTime = performance.now();
		tick();
	}

	function tick() {
		if (!isHolding || startTime === null) return;
		// A disabled button never hears the release.
		if (disabled) return cancelHold();

		const held = Math.min((performance.now() - startTime) / duration, 1);
		progress = from + (1 - from) * held;

		if (held >= 1) {
			complete();
			return;
		}

		rafId = requestAnimationFrame(tick);
	}

	function cancelHold() {
		if (!isHolding) return;
		isHolding = false;
		startTime = null;
		if (rafId !== null) {
			cancelAnimationFrame(rafId);
			rafId = null;
		}
		// WHY: dropping is-holding lets the fill retract via the CSS transition below
		progress = 0;
	}

	function complete() {
		isHolding = false;
		startTime = null;
		if (rafId !== null) {
			cancelAnimationFrame(rafId);
			rafId = null;
		}
		onConfirm();
		// Reset after confirm fires
		progress = 0;
	}

	function handlePointerdown(e: PointerEvent) {
		// The right button opens a menu. Held, it confirmed too.
		if (e.button === 0) startHold();
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === " " || e.key === "Enter") {
			e.preventDefault();
			// Past the confirm the key is still down, and its repeats would start a second hold.
			if (!e.repeat) startHold();
		}
	}

	function handleKeyup(e: KeyboardEvent) {
		if (e.key === " " || e.key === "Enter") {
			// Space clicks on keyup, and that click would arm the button behind a real hold.
			e.preventDefault();
			cancelHold();
		}
	}

	function disarm() {
		armed = false;
		if (armTimer !== null) clearTimeout(armTimer);
		armTimer = null;
	}

	// A pointer or a held key sends detail 1 or more. Assistive tech's activate sends a bare click, detail 0.
	function handleClick(e: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement }) {
		restProps.onclick?.(e);
		if (disabled || e.detail !== 0) return;
		if (armed) {
			disarm();
			onConfirm();
			return;
		}
		armed = true;
		armTimer = setTimeout(disarm, ARM_MS);
	}

	const press: HTMLButtonAttributes = $derived({
		...restProps,
		type: "button",
		disabled,
		"data-holding": isHolding,
		"data-armed": armed,
		onclick: handleClick,
		onpointerdown: handlePointerdown,
		onpointerup: cancelHold,
		onpointerleave: cancelHold,
		onpointercancel: cancelHold,
		onkeydown: handleKeydown,
		onkeyup: handleKeyup,
		onblur: (e) => {
			cancelHold();
			disarm();
			restProps.onblur?.(e);
		},
	});
</script>

<!-- ========================= MARKUP -->
<!-- Both labels share one cell, so the button keeps its width when they swap. A hidden one
     isn't part of the name. -->
{#snippet words()}
	<span class="grid min-w-0 [justify-content:inherit]">
		{@render label(idle, !isHolding)}
		{@render label(holding, isHolding)}
	</span>
{/snippet}

{#snippet label(content: Snippet, shown: boolean)}
	<span
		class={[
			"col-start-1 row-start-1 flex min-w-0 items-center [justify-content:inherit] gap-1.5 transition-opacity duration-quick ease-out",
			!shown && "invisible opacity-0",
		]}
	>
		{@render content()}
	</span>
{/snippet}

{#snippet face()}
	{@render words()}
	<!-- The fill carries its own copy of the words, so each letter turns white as the red reaches it. -->
	<span
		aria-hidden="true"
		class="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] [justify-content:inherit] [padding:inherit]"
		style="--progress: {progress}"
	>
		<span
			bind:this={fill}
			class={[
				"hold-to-confirm-fill absolute inset-0 flex items-center [justify-content:inherit] [padding:inherit]",
				{ "is-holding": isHolding },
			]}
		>
			{@render words()}
		</span>
	</span>
{/snippet}

{#if variant}
	<Button
		{variant}
		{size}
		{icon}
		{...press as ButtonProps}
		class={["hold-to-confirm relative", className]}
	>
		{@render face()}
	</Button>
{:else}
	<button
		{...press}
		class={cn(
			"hold-to-confirm relative flex w-full items-center select-none any-pointer-coarse:min-h-11 disabled:pointer-events-none disabled:opacity-50",
			className,
		)}
	>
		{@render face()}
	</button>
{/if}
<!-- Outside the button so it isn't part of its name, and mounted empty so the prompt is read when it lands. -->
<LiveRegion message={armed ? confirmPrompt : ""} />

<!-- ========================= STYLE -->
<style>
	@layer theme, base, components, utilities;

	@layer components {
		:global(.hold-to-confirm) {
			touch-action: none;
		}

		/* The fill is cut, not scaled, so its words and its sheen never stretch. A step darker than
		   the red itself, because white words on that are 4.1:1, and 3.7:1 in dark. */
		.hold-to-confirm-fill {
			clip-path: inset(0 calc((1 - var(--progress, 0)) * 100%) 0 0);
			color: var(--color-destructive-foreground);
			background: linear-gradient(
					to bottom,
					color-mix(in oklch, var(--color-destructive-foreground) 14%, transparent),
					transparent 55%
				)
				color-mix(in oklab, var(--color-destructive) 85%, black);
			transition: clip-path var(--duration-quick) var(--ease-smooth-out);
		}

		.hold-to-confirm-fill.is-holding {
			transition: none;
		}

		/* The fill still tracks the hold, since it's how long is left. Letting go empties it at once. */
		@media (prefers-reduced-motion: reduce) {
			.hold-to-confirm-fill {
				transition: none;
			}
		}

		/* High contrast mode paints every fill the page's colour, so the hold showed nothing.
		   A picked menu row is already in the Highlight colour. */
		@media (forced-colors: active) {
			.hold-to-confirm-fill {
				forced-color-adjust: none;
				color: Canvas;
				background: CanvasText;
			}
		}
	}
</style>
