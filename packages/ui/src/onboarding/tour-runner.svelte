<script lang="ts">
	import { fromAction } from "svelte/attachments";
	// The only file that knows Zag. Swap the machine and nothing else in the package changes.
	import * as zag from "@zag-js/tour";
	import { normalizeProps, portal, useMachine } from "@zag-js/svelte";
	import { onMount, tick, untrack, type Snippet } from "svelte";
	import TourCard from "#src/onboarding/tour-card.svelte";
	import { legAround, type Stop } from "#src/onboarding/run-state.js";
	import type { Outcome, Strings, Tour, TourCardProps } from "#src/onboarding/types.js";
	import { isTyping } from "#src/onboarding/typing.js";

	let {
		tour,
		stops,
		start,
		strings,
		card,
		hrefOf,
		onStep,
		onTravel,
		onFinish,
	}: {
		tour: Tour;
		/** Every step of the tour, other pages included. Empty for an intro. */
		stops: Stop[];
		/** The place in `stops` to open on. Its page is the one this runner covers. */
		start: number;
		strings: Strings;
		card?: Snippet<[TourCardProps]>;
		/** The URL of a step on another page, or null when nothing can open it. */
		hrefOf: (stop: Stop) => string | null;
		onStep: (index: number) => void;
		onTravel: (stop: Stop) => void;
		/** `null` means the tour never showed, so nothing is worth recording. */
		onFinish: (outcome: Outcome | null) => void;
	} = $props();

	// The provider keys this component per run and page, so none of these change under it.
	const fixed = untrack(() => ({ tour, stops, start }));
	const intro = fixed.tour.kind === "intro" ? fixed.tour : null;
	const [from, to] = intro ? [0, 1] : legAround(fixed.stops, fixed.start);
	const endsHere = intro !== null || to === fixed.stops.length;

	const lit = (stop: Stop) => document.querySelector<HTMLElement>(stop.step.target);
	const isShown = (stop: Stop) => lit(stop)?.checkVisibility() ?? false;

	const zagSteps: zag.StepDetails[] = intro
		? [{ id: "intro", type: "dialog", title: intro.title, description: intro.body, backdrop: true }]
		: fixed.stops.slice(from, to).map((stop, i) => ({
				id: `step-${i}`,
				type: "tooltip",
				target: () => lit(stop),
				title: stop.step.title,
				description: stop.step.body,
				placement: stop.step.placement ?? "bottom",
				offset: { mainAxis: 12 },
				backdrop: true,
			}));

	let finished = false;
	function finish(outcome: Outcome | null) {
		if (finished) return;
		finished = true;
		onFinish(outcome);
	}

	// Zag reports "dismissed" then "completed" on this page's last step, so the dismissal waits a
	// microtask. The completion wins only when the tour ends on this page.
	function onStatusChange({ status }: zag.StatusChangeDetails) {
		if (status === "completed" && endsHere) finish("completed");
		else if (status === "dismissed" || status === "skipped")
			queueMicrotask(() => finish("dismissed"));
		else if (status === "not-found") finish(null);
	}

	function onStepChange({ stepIndex }: zag.StepChangeDetails) {
		if (!intro && stepIndex >= 0) onStep(fixed.stops[from + stepIndex].index);
	}

	const id = $props.id();
	const service = useMachine(zag.machine, () => ({
		id,
		steps: zagSteps,
		onStatusChange,
		onStepChange,
		closeOnInteractOutside: false,
		spotlightOffset: { x: 8, y: 8 },
		spotlightRadius: 10,
		translations: {
			progressText: ({ current, total }) => strings.progress(current + 1, total),
			nextStep: strings.next,
			prevStep: strings.back,
			close: strings.skip,
			skip: strings.skip,
		},
	}));
	const api = $derived(zag.connect(service, normalizeProps));

	const dismiss = () => service.send({ type: "DISMISS" });

	onMount(() => api.start(zagSteps[fixed.start - from].id));

	// Zag marks a repositioning (scroll, resize) with a zero-length spotlight transition. The
	// backdrop hole has to snap with it, or it trails the ring.
	const instant = $derived(String(api.getSpotlightProps().style ?? "").includes("0ms"));

	// Zag's `inset: 0` backdrop spans only the first viewport of an unpositioned body, while its
	// hole uses page coordinates. Give it the page height Zag measures.
	const pageHeight = $derived(
		api.step?.type === "tooltip" ? service.context.get("boundarySize").height : null,
	);

	let cardEl = $state<HTMLElement | null>(null);
	let cleanupMargin: (() => void) | null = null;

	// Under 640px the card is a sheet over the bottom of the screen. Scroll the target above it.
	$effect(() => {
		const step = api.open ? api.step : null;
		cleanupMargin?.();
		cleanupMargin = null;
		if (!step?.target || !matchMedia("(max-width: 639px)").matches) return;
		let cancelled = false;
		void tick().then(() => {
			const target = step.target?.();
			if (cancelled || !target || !cardEl) return;
			const previous = target.style.scrollMarginBottom;
			target.style.scrollMarginBottom = `${cardEl.offsetHeight + 16}px`;
			target.scrollIntoView({ block: "nearest", behavior: "instant" });
			cleanupMargin = () => {
				target.style.scrollMarginBottom = previous;
			};
		});
		return () => {
			cancelled = true;
		};
	});

	const position = $derived(from + Math.max(api.stepIndex, 0));
	const stop = $derived(intro ? null : fixed.stops[position]);
	const total = intro ? 1 : fixed.stops.length;
	const waitsForClick = $derived(stop?.step.advanceOn === "click");
	const interactive = $derived(waitsForClick || stop?.step.interact === true);

	const goNext = $derived.by(() => {
		if (position === total - 1) return dismiss;
		if (position + 1 < to) return () => api.next();
		const ahead = fixed.stops[position + 1];
		return hrefOf(ahead) === null ? null : () => onTravel(ahead);
	});

	const goBack = $derived.by(() => {
		if (position === 0 || (position === from && hrefOf(fixed.stops[from - 1]) === null))
			return null;
		return () => {
			// A step that opened behind a click may be gone again, so Back passes over it.
			for (let i = position - 1; i >= from; i -= 1) {
				if (lit(fixed.stops[i])) return api.setStep(zagSteps[i - from].id);
			}
			if (from > 0) onTravel(fixed.stops[from - 1]);
		};
	});

	let targetGone = $state(false);

	$effect(() => {
		const current = stop;
		if (!waitsForClick || !current) return;
		const check = () => {
			targetGone = !isShown(current);
		};
		check();
		const observer = new MutationObserver(check);
		observer.observe(document.documentElement, {
			childList: true,
			subtree: true,
			attributes: true,
			attributeFilter: ["class", "style", "hidden"],
		});
		return () => observer.disconnect();
	});

	// Capture, so a handler that stops the click can't hold the tour. A click that opens the next
	// page needs nothing here: the provider resumes on the new route.
	$effect(() => {
		const current = stop;
		if (!waitsForClick || !current || !api.open) return;
		if (position + 1 === to && !endsHere) return;
		const onclick = (event: MouseEvent) => {
			if (event.target instanceof Node && lit(current)?.contains(event.target)) goNext?.();
		};
		document.addEventListener("click", onclick, true);
		return () => document.removeEventListener("click", onclick, true);
	});

	const next = $derived(waitsForClick && !targetGone ? null : goNext);

	function onkeydown(event: KeyboardEvent) {
		if (event.defaultPrevented || isTyping(event)) return;
		if (event.key === "ArrowRight" && position < total - 1) next?.();
		else if (event.key === "ArrowLeft") goBack?.();
	}

	const cardProps = $derived<TourCardProps>({
		step: intro
			? { title: intro.title, body: intro.body, image: intro.image }
			: fixed.stops[position].step,
		intro: intro !== null,
		index: position,
		total,
		next,
		back: goBack,
		close: dismiss,
		titleAttrs: api.getTitleProps(),
		bodyAttrs: api.getDescriptionProps(),
	});
</script>

{#if api.step}
	<div
		{@attach fromAction(portal, () => undefined)}
		{...api.getBackdropProps()}
		class="tour-backdrop"
		style:bottom={pageHeight ? "auto" : undefined}
		style:height={pageHeight ? `${pageHeight}px` : undefined}
		data-instant={instant || undefined}
	></div>
	<div
		{@attach fromAction(portal, () => undefined)}
		{...api.getSpotlightProps()}
		class="tour-spotlight"
	></div>
	{#if interactive}
		<div
			{@attach fromAction(portal, () => undefined)}
			{...api.getSpotlightProps()}
			data-part="guard"
			class="tour-guard"
		></div>
	{/if}
	<div
		{@attach fromAction(portal, () => undefined)}
		{...api.getPositionerProps()}
		class="tour-positioner"
	>
		<div
			{...api.getContentProps()}
			{onkeydown}
			bind:this={cardEl}
			class={[
				"tour-card bg-popover text-popover-foreground ring-foreground/10 shadow-overlay pointer-events-auto max-w-full text-sm ring-1 outline-none max-sm:w-full",
				intro ? "w-96 rounded-2xl" : "w-80 rounded-xl",
			]}
		>
			{#if card}
				{@render card(cardProps)}
			{:else}
				<TourCard {...cardProps} {strings} />
			{/if}
		</div>
	</div>
{/if}

<style>
	@layer theme, base, components, utilities;

	@layer components {
		.tour-backdrop,
		.tour-spotlight,
		.tour-guard,
		.tour-positioner {
			--tour-z-index: 60;
			z-index: calc(var(--tour-layer) + var(--tour-z-index));
		}
		.tour-backdrop {
			background: oklch(0 0 0 / 0.5);
			transition: clip-path var(--duration-fast) var(--ease-smooth-out);
		}
		.tour-backdrop[data-instant] {
			transition-duration: 0ms;
		}
		.tour-spotlight {
			outline: 2px solid oklch(1 0 0 / 0.7);
			transition-property: left, top, width, height;
			transition-duration: var(--duration-fast);
			transition-timing-function: var(--ease-smooth-out);
		}
		/* Covers the spotlight's 8px margin, and leaves the target itself open. */
		.tour-guard {
			pointer-events: auto !important;
			clip-path: polygon(
				evenodd,
				0 0,
				100% 0,
				100% 100%,
				0 100%,
				0 0,
				8px 8px,
				calc(100% - 8px) 8px,
				calc(100% - 8px) calc(100% - 8px),
				8px calc(100% - 8px),
				8px 8px
			);
		}
		.tour-positioner[data-type="dialog"] {
			position: fixed;
			inset: 0;
			display: grid;
			place-items: center;
			padding: 1rem;
			pointer-events: none;
		}
		.tour-card {
			transition-property: opacity, scale;
			transition-duration: var(--duration-fast);
			transition-timing-function: var(--ease-smooth-out);
		}
		@starting-style {
			.tour-card[data-state="open"] {
				opacity: 0;
				scale: 0.97;
			}
		}

		@media (max-width: 639px) {
			.tour-positioner {
				position: fixed !important;
				inset: auto 0 0 0 !important;
				transform: none !important;
				translate: none !important;
				min-width: 0 !important;
				width: auto !important;
				display: block !important;
				padding: 0.75rem 0.75rem calc(0.75rem + env(safe-area-inset-bottom));
			}
		}
		@media (prefers-reduced-motion: reduce) {
			.tour-backdrop,
			.tour-spotlight,
			.tour-card {
				transition: none;
			}
		}
	}
</style>
