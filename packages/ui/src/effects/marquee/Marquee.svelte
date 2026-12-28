<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import { prefersReducedMotion } from "svelte/motion";
	import "#src/effects/marquee/Marquee.css";
	import { cn } from "#src/lib/utils.js";
	import type { Snippet } from "svelte";

	// =========================
	// TYPES
	// =========================
	interface MarqueeProps {
		children: Snippet;
		class?: string;
		reverse?: boolean;
		/** Holds still under a mouse. Default `true`. */
		pauseOnHover?: boolean;
		/**
		 * Holds still while `true`. A tap flips it, so bind it to a pause button too: a keyboard
		 * needs one on any loop that runs past 5 seconds.
		 */
		paused?: boolean;
		vertical?: boolean;
		repeat?: number;
		duration?: string;
		gap?: string;
		/** Scroll speed in px/s. Sets the loop time from the measured track, and wins over `duration`. */
		speed?: number;
		/** Fades both ends along the scroll axis. Any CSS length, such as `16px` or `13%`. */
		fade?: string;
		/** Waits this many ms before the first scroll starts. */
		delay?: number;
		/**
		 * Scrolls only while the content overflows the box; when it fits, the box shrinks to it,
		 * drops its padding and shows one still copy.
		 */
		overflowOnly?: boolean;
		style?: string;
	}

	// =========================
	// PROPS
	// =========================
	let {
		children,
		class: className = "",
		reverse = false,
		pauseOnHover = true,
		paused = $bindable(false),
		vertical = false,
		repeat = 4,
		duration,
		gap,
		speed,
		fade,
		delay,
		overflowOnly = false,
		style,
	}: MarqueeProps = $props();

	// =========================
	// STATE
	// =========================
	let rootEl = $state<HTMLDivElement | null>(null);
	let isVisible = $state(true);
	let tabActive = $state(true);
	let boxSize = $state(0);
	let trackSize = $state(0);
	let gapSize = $state(0);

	// =========================
	// DERIVED
	// =========================
	// WHY: pause the scroll whenever it can't be seen, so an offscreen or
	// background-tab marquee stops burning paint/compositor budget.
	let unseen = $derived(!isVisible || !tabActive);

	// WHY: the 0.5px slack absorbs the rounding between a fractional text width and its box.
	let overflowing = $derived(trackSize > boxSize + 0.5);
	let still = $derived(overflowOnly && !overflowing);
	// Under reduced motion the strip scrolls by hand, and a keyboard can only scroll what it can focus.
	let byHand = $derived(prefersReducedMotion.current && overflowing);
	// WHY: two copies loop seamlessly once one copy is wider than the box.
	let copies = $derived(overflowOnly ? (overflowing ? 2 : 1) : repeat);
	let loopSeconds = $derived(speed && trackSize > 0 ? (trackSize + gapSize) / speed : undefined);

	// WHY: only emit the CSS vars that were passed as props, so a consumer can
	// still override timing or spacing with a `[--duration:24s]` utility class.
	let styleVars = $derived(
		[
			loopSeconds ? `--duration:${loopSeconds}s` : duration && `--duration:${duration}`,
			gap && `--gap:${gap}`,
			fade && `--marquee-fade:${fade}`,
			delay && `--marquee-delay:${delay}ms`,
			style,
		]
			.filter(Boolean)
			.join(";"),
	);

	// =========================
	// FUNCTIONS
	// =========================
	/** A finger can't hover, so a tap holds the strip still and the next one lets it go. */
	function tap(event: PointerEvent) {
		if (event.pointerType !== "touch" || still) return;
		if (event.target instanceof Element && event.target.closest("a, button")) return;
		paused = !paused;
	}

	// =========================
	// EFFECTS
	// =========================
	$effect(() => {
		if (!rootEl) return;
		const observer = new IntersectionObserver(
			([entry]) => {
				isVisible = entry.isIntersecting;
			},
			{ threshold: 0 },
		);
		observer.observe(rootEl);
		return () => observer.disconnect();
	});

	$effect(() => {
		const firstTrack = rootEl?.firstElementChild;
		if (!rootEl || !firstTrack || !(speed || overflowOnly || prefersReducedMotion.current)) return;
		const root = rootEl;
		const measure = () => {
			const computed = getComputedStyle(root);
			const box = root.getBoundingClientRect();
			const track = firstTrack.getBoundingClientRect();
			const padStart = parseFloat(vertical ? computed.paddingTop : computed.paddingLeft) || 0;
			const padEnd = parseFloat(vertical ? computed.paddingBottom : computed.paddingRight) || 0;
			// Rects carry an ancestor's CSS scale, padding and speed don't. Back to the box's own
			// pixels, or a scaled box loops at the wrong speed.
			const own = vertical ? root.offsetHeight : root.offsetWidth;
			const scale = own ? (vertical ? box.height : box.width) / own : 1;
			boxSize = (vertical ? box.height : box.width) / scale - padStart - padEnd;
			trackSize = (vertical ? track.height : track.width) / scale;
			gapSize = parseFloat(vertical ? computed.rowGap : computed.columnGap) || 0;
		};
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(root);
		observer.observe(firstTrack);
		return () => observer.disconnect();
	});

	$effect(() => {
		const onVisibility = () => {
			tabActive = document.visibilityState === "visible";
		};
		document.addEventListener("visibilitychange", onVisibility);
		return () => document.removeEventListener("visibilitychange", onVisibility);
	});
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<!-- The tap is a finger's version of hover. The keyboard's way to pause is the button `paused` binds to. -->
<!-- svelte-ignore a11y_no_static_element_interactions, a11y_no_noninteractive_tabindex -->
<div
	bind:this={rootEl}
	class={cn("marquee", vertical && "marquee--vertical", className)}
	style={styleVars}
	data-pause-hover={pauseOnHover ? "" : undefined}
	data-paused={paused || unseen ? "" : undefined}
	data-overflow-only={overflowOnly ? "" : undefined}
	data-still={still ? "" : undefined}
	data-fade={fade && !still ? "" : undefined}
	onpointerup={tap}
	tabindex={byHand ? 0 : undefined}
>
	{#each Array(copies).fill(0) as _, i (i)}
		<div
			class={cn("marquee__track", reverse && "marquee__track--reverse")}
			aria-hidden={i > 0 ? "true" : undefined}
			inert={i > 0}
		>
			{@render children?.()}
		</div>
	{/each}
</div>
