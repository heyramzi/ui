<script lang="ts" module>
	import type { Snippet } from "svelte";

	/** One side of the comparison. `sources` turns the image into a `<picture>`. */
	export interface ComparisonImage {
		src: string;
		alt: string;
		/** Modern formats tried before `src`, such as an AVIF with the PNG as the fallback. */
		sources?: readonly { srcset: string; type: string }[];
		/** Intrinsic size, so the browser reserves the frame before the image lands. */
		width?: number;
		height?: number;
	}
</script>

<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import "#src/effects/image-comparison/ImageComparison.css";
	import { cn } from "#src/lib/utils.js";
	import { CaretLeft, CaretRight } from "phosphor-svelte";
	import { untrack } from "svelte";
	import { positionAt } from "#src/effects/image-comparison/compare.js";

	// =========================
	// TYPES
	// =========================
	interface ImageComparisonProps {
		/** Image shown on the left of the handle. */
		before: ComparisonImage;
		/** Image shown on the right of the handle. */
		after: ComparisonImage;
		/** Handle position, 0-100. Bind it to read it or to move the handle from outside. */
		position?: number;
		/** Track the pointer without a press. The handle returns to where it began. */
		hover?: boolean;
		/**
		 * Positions the handle visits once on mount, then it returns to where it began.
		 * It stops for good at the first touch. Tells a visitor the frame moves.
		 */
		hint?: readonly number[];
		/** Load both images now, ahead of the rest of the page. For a frame above the fold. */
		eager?: boolean;
		/** Label announced for the slider. */
		label?: string;
		/** A label drawn over the left side, such as "Before". */
		beforeBadge?: Snippet;
		/** A label drawn over the right side, such as "After". */
		afterBadge?: Snippet;
		/** Which edge the badges sit on. */
		badgeEdge?: "top" | "bottom";
		class?: string;
	}

	// =========================
	// PROPS
	// =========================
	let {
		before,
		after,
		position = $bindable(50),
		hover = false,
		hint,
		eager = false,
		label = "Compare before and after",
		beforeBadge,
		afterBadge,
		badgeEdge = "bottom",
		class: className,
	}: ImageComparisonProps = $props();

	// =========================
	// STATE
	// =========================
	// WHY: the handle's first position is where `hover` and `hint` bring it back to.
	const rest = untrack(() => position);
	let range: HTMLInputElement;
	let dragging = false;
	let start = { x: 0, y: 0 };
	/** The handle sits right under the finger or the keys. Every other move glides. */
	let direct = $state(false);
	let hinting = $state(false);
	let touched = $state(false);

	// =========================
	// EFFECTS
	// =========================
	const HINT_DELAY = 800;
	const HINT_STEP = 900;

	$effect(() => {
		const steps = hint;
		if (touched || !steps?.length) return;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		const timers: ReturnType<typeof setTimeout>[] = [];
		hinting = true;
		[...steps, rest].forEach((stop, index) => {
			timers.push(
				setTimeout(
					() => {
						position = stop;
					},
					HINT_DELAY + index * HINT_STEP,
				),
			);
		});
		timers.push(
			setTimeout(
				() => {
					hinting = false;
				},
				HINT_DELAY + steps.length * HINT_STEP + HINT_STEP / 2,
			),
		);
		return () => {
			timers.forEach(clearTimeout);
			hinting = false;
		};
	});

	// =========================
	// FUNCTIONS
	// =========================
	// WHY: the effect reads `touched`, so setting it runs the effect's cleanup and cancels the timers.
	function touch() {
		touched = true;
	}

	function moveTo(event: PointerEvent & { currentTarget: HTMLElement }) {
		touch();
		const rect = event.currentTarget.getBoundingClientRect();
		position = positionAt(event.clientX, rect.left, rect.width);
	}

	function press(event: PointerEvent & { currentTarget: HTMLElement }) {
		if (event.button !== 0 || !event.isPrimary) return;
		// WHY capture: a drag that leaves the frame keeps going, and ends wherever it's let go.
		event.currentTarget.setPointerCapture(event.pointerId);
		start = { x: event.clientX, y: event.clientY };
		dragging = true;
		direct = false;
		// WHY a finger waits: this may be the start of a page scroll, which must not move the
		// handle. A sideways move takes it, and a tap lands on release.
		if (event.pointerType !== "touch") moveTo(event);
	}

	function move(event: PointerEvent & { currentTarget: HTMLElement }) {
		if (dragging) {
			const across = Math.abs(event.clientX - start.x);
			const down = Math.abs(event.clientY - start.y);
			if (event.pointerType === "touch" && !direct && across <= down) return;
			direct = true;
		}
		if (dragging || hover) moveTo(event);
	}

	function drop(event: PointerEvent & { currentTarget: HTMLElement }) {
		if (!dragging) return;
		moveTo(event);
		dragging = false;
		// On release, since the press itself takes focus away. Now the arrow keys pick up from here.
		range.focus({ preventScroll: true });
	}

	function leave() {
		dragging = false;
		if (!hover) return;
		direct = false;
		position = rest;
	}
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
{#snippet picture(side: ComparisonImage, cls: string)}
	{#if side.sources?.length}
		<picture>
			{#each side.sources as source (source.type)}
				<source srcset={source.srcset} type={source.type} />
			{/each}
			{@render img(side, cls)}
		</picture>
	{:else}
		{@render img(side, cls)}
	{/if}
{/snippet}

{#snippet img(side: ComparisonImage, cls: string)}
	<img
		class={cls}
		src={side.src}
		alt={side.alt}
		width={side.width}
		height={side.height}
		draggable="false"
		loading={eager ? "eager" : undefined}
		fetchpriority={eager ? "high" : undefined}
	/>
{/snippet}

<!-- The range input inside takes the keyboard; these handlers only follow the pointer. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class={cn("hr-compare", className)}
	style="--hr-compare-pos:{position}"
	data-eased={direct ? undefined : ""}
	data-hinting={hinting ? "" : undefined}
	data-badges={badgeEdge}
	onpointerdown={press}
	onpointermove={move}
	onpointerup={drop}
	onpointercancel={() => (dragging = false)}
	onpointerleave={leave}
	onkeydown={() => {
		touch();
		direct = true;
	}}
>
	{@render picture(before, "hr-compare__img")}
	{@render picture(after, "hr-compare__img hr-compare__img--after")}
	{#if beforeBadge}
		<div class="hr-compare__badge hr-compare__badge--before">{@render beforeBadge()}</div>
	{/if}
	{#if afterBadge}
		<div class="hr-compare__badge hr-compare__badge--after">{@render afterBadge()}</div>
	{/if}
	<!-- WHY ltr: the first image is always on the left, so the right arrow key has to go right. -->
	<input
		bind:this={range}
		class="hr-compare__range"
		type="range"
		dir="ltr"
		min="0"
		max="100"
		step="1"
		aria-label={label}
		aria-valuetext="{Math.round(position)}%"
		bind:value={position}
	/>
	<div class="hr-compare__handle">
		<span class="hr-compare__grip" aria-hidden="true">
			<CaretLeft aria-hidden="true" weight="bold" />
			<CaretRight aria-hidden="true" weight="bold" />
		</span>
	</div>
</div>
