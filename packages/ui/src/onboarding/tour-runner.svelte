<script lang="ts" module>
	/** Where the last page's card stood when that page went away, in window pixels. */
	let parting: { pose: Pose; fit: number; at: number } | null = null;

	/** Past this many ms the page has painted without a tour, so the next card fades in instead. */
	const PARTING_MS = 100;

	function shift(pose: Pose, by: 1 | -1): Pose {
		const [dx, dy] = [scrollX * by, scrollY * by];
		const { rect } = pose;
		return {
			...pose,
			x: pose.x + dx,
			y: pose.y + dy,
			rect: { ...rect, x: rect.x + dx, y: rect.y + dy },
		};
	}
</script>

<script lang="ts">
	import { fromAction } from "svelte/attachments";
	// The only file that knows Zag. Swap the machine and nothing else in the package changes.
	import * as zag from "@zag-js/tour";
	import { normalizeProps, portal, useMachine } from "@zag-js/svelte";
	import { onDestroy, onMount, tick, untrack, type Snippet } from "svelte";
	import type { TransitionConfig } from "svelte/transition";
	import { BorderBeam } from "#src/effects/border-beam/index.js";
	import { FEEDBACK_MS, durationMs } from "#src/lib/motion.js";
	import { LIGHT_MARGIN, arrowAt, dimPath, lightRadius, type Pose } from "#src/onboarding/pose.js";
	import TourCard from "#src/onboarding/tour-card.svelte";
	import { legAround, type Stop } from "#src/onboarding/run-state.js";
	import type { Outcome, Side, Strings, Tour, TourCardProps } from "#src/onboarding/types.js";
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
				offset: { mainAxis: 14 },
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
		spotlightOffset: { x: LIGHT_MARGIN, y: LIGHT_MARGIN },
		translations: {
			progressText: ({ current, total }) => strings.progress(current + 1, total),
			nextStep: strings.next,
			prevStep: strings.back,
			close: strings.skip,
			skip: strings.skip,
		},
	}));
	const api = $derived(zag.connect(service, normalizeProps));

	// Zag attaches its inline styles under a symbol. Dropped here, since they'd jump where ours travel.
	const plain = (props: object): Record<string, unknown> =>
		Object.fromEntries(Object.entries(props));

	const dismiss = () => service.send({ type: "DISMISS" });

	onMount(() => api.start(zagSteps[fixed.start - from].id));

	// A tour that crosses to a new page picks its card up where the last page left it.
	const carried = parting && performance.now() - parting.at < PARTING_MS ? parting : null;
	parting = null;
	let pose = $state.raw<Pose | null>(carried && shift(carried.pose, 1));
	let gliding = $state(carried !== null);

	// Light, card and arrow move as one, so all of it changes when Zag has placed the card.
	$effect.pre(() => {
		const offset = service.context.get("floatingOffset");
		if (!offset) return;
		const rect = service.context.get("targetRect");
		untrack(() => {
			const target = service.context.get("resolvedTarget");
			const side = (service.context.get("currentPlacement") ?? "bottom").split("-")[0] as Side;
			pose = { ...offset, rect, side, radius: lightRadius(target, rect) };
		});
	});

	// Zag raises this for a scroll or a resize, where the light has to stick to its target.
	const instant = $derived(service.context.get("suppressSpotlightTransition") && !gliding);

	let ending = $state(false);

	// The card's natural height. The positioner takes it at once and the card eases to it.
	let fit = $state(carried?.fit ?? 0);
	let eased = $state(carried !== null);
	let width = $state(0);
	let flowEl = $state<HTMLElement | null>(null);

	function measure(height: number | undefined) {
		if (!height || height === fit) return;
		if (fit) eased = true;
		fit = height;
	}

	// The card narrows round the check at the end. Its words keep the width they had.
	function measureWidth(value: number | undefined) {
		if (value && !ending) width = value;
	}

	// Before the next frame, so Zag places the new step's card at the height it will have.
	$effect(() => {
		void api.stepIndex;
		const el = flowEl;
		if (el) untrack(() => measure(el.offsetHeight));
	});

	onDestroy(() => {
		if (finished || intro || !pose) return;
		parting = { pose: shift(pose, -1), fit, at: performance.now() };
	});

	// Closed only while a step waits for its target. Starting and ending have their own fades.
	const phase = $derived(api.open || service.state.matches("tourInactive") ? "open" : "closed");

	/** Only a tour that ended fades out. One that crosses to a new page hands its card over. */
	function depart(node: HTMLElement): TransitionConfig {
		if (!finished) return { duration: 0 };
		const opacity = Number(getComputedStyle(node).opacity);
		return { duration: durationMs("quick"), css: (t) => `opacity: ${t * opacity}` };
	}

	// The last button lifts the dim and draws the check, then the tour closes.
	const endWell = () => {
		ending = true;
	};
	$effect(() => {
		if (!ending) return;
		const timer = setTimeout(dismiss, durationMs("fast") + FEEDBACK_MS.hold);
		return () => clearTimeout(timer);
	});

	// Zag's `inset: 0` backdrop spans only the first viewport of an unpositioned body, while its
	// hole uses page coordinates. Give it the page height Zag measures.
	const pageHeight = $derived(
		api.step?.type === "tooltip" ? service.context.get("boundarySize").height : null,
	);

	let cleanupMargin: (() => void) | null = null;

	/** The sheet's own margin, the light's, and some air between the two. */
	const SHEET_GAP = 12 + LIGHT_MARGIN + 16;

	// Under 640px the card is a sheet over the bottom of the screen. Scroll the target above it.
	$effect(() => {
		const step = api.open ? api.step : null;
		cleanupMargin?.();
		cleanupMargin = null;
		if (!step?.target || !matchMedia("(max-width: 639px)").matches) return;
		let cancelled = false;
		void tick().then(() => {
			const target = step.target?.();
			if (cancelled || !target || !flowEl) return;
			const previous = target.style.scrollMarginBottom;
			target.style.scrollMarginBottom = `${flowEl.offsetHeight + SHEET_GAP}px`;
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
		if (position === total - 1) return intro || card ? dismiss : endWell;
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
			if (!(event.target instanceof Node) || !lit(current)?.contains(event.target)) return;
			// The click did the work already, and may be leaving the page, so no check holds it.
			if (position === total - 1) dismiss();
			else goNext?.();
		};
		document.addEventListener("click", onclick, true);
		return () => document.removeEventListener("click", onclick, true);
	});

	const next = $derived(waitsForClick && !targetGone ? null : goNext);

	function onkeydown(event: KeyboardEvent) {
		if (event.defaultPrevented || ending || isTyping(event)) return;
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
		{...plain(api.getBackdropProps())}
		out:depart|global
		hidden={false}
		class="tour-backdrop"
		style="--tour-layer: 0"
		style:clip-path={intro ? undefined : pose ? dimPath(pose) : "inset(100%)"}
		style:bottom={pageHeight ? "auto" : undefined}
		style:height={pageHeight ? `${pageHeight}px` : undefined}
		data-instant={instant || undefined}
		data-state={phase}
		data-carried={carried ? "" : undefined}
		data-ending={ending || undefined}
	></div>
	{#if pose && !intro}
		<div
			{@attach fromAction(portal, () => undefined)}
			{...plain(api.getSpotlightProps())}
			out:depart|global
			ontransitionend={() => (gliding = false)}
			hidden={false}
			class="tour-spotlight"
			style="--tour-layer: 1"
			style:left={`${pose.rect.x}px`}
			style:top={`${pose.rect.y}px`}
			style:width={`${pose.rect.width}px`}
			style:height={`${pose.rect.height}px`}
			style:border-radius={`${pose.radius}px`}
			data-state={phase}
			data-instant={instant || undefined}
			data-carried={carried ? "" : undefined}
			data-ending={ending || undefined}
		>
			<BorderBeam class="size-full" active={interactive} borderRadius={pose.radius}>
				<span></span>
			</BorderBeam>
		</div>
	{/if}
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
		{...plain(api.getPositionerProps())}
		out:depart|global
		class="tour-positioner"
		style="--tour-layer: 2"
		style:transform={pose ? `translate3d(${pose.x}px, ${pose.y}px, 0)` : "translateY(-100vh)"}
		style:width={ending ? `${width}px` : undefined}
		style:--tour-fit={fit ? `${fit}px` : undefined}
		style:--tour-arrow={pose ? `${arrowAt(pose, width, fit)}px` : undefined}
		data-instant={instant || undefined}
	>
		<div
			{...api.getContentProps()}
			{onkeydown}
			bind:offsetWidth={null, measureWidth}
			hidden={false}
			class={[
				"tour-card bg-popover text-popover-foreground ring-foreground/10 shadow-overlay pointer-events-auto max-w-full text-sm ring-1 outline-none max-sm:w-full",
				intro ? "w-96 rounded-2xl" : "w-80 rounded-xl",
			]}
			data-state={phase}
			data-side={pose?.side}
			data-carried={carried ? "" : undefined}
			data-fit={fit ? "" : undefined}
			data-eased={eased || undefined}
			data-ending={ending || undefined}
		>
			{#if pose && !intro}
				{#key pose.side}
					<span
						class="tour-arrow bg-popover border-foreground/10 rounded-tl-[3px] border-t border-l"
						data-ending={ending || undefined}
						aria-hidden="true"
					></span>
				{/key}
			{/if}
			<div class="relative h-full overflow-clip rounded-[inherit]">
				<div
					bind:this={flowEl}
					bind:offsetHeight={null, measure}
					class="rounded-[inherit]"
					style:width={ending ? `${width}px` : undefined}
					style:margin-left={ending ? `calc(50% - ${width / 2}px)` : undefined}
				>
					{#if card}
						{@render card(cardProps)}
					{:else}
						<TourCard {...cardProps} {strings} {ending} />
					{/if}
				</div>
			</div>
		</div>
	</div>
{/if}

<style>
	@layer theme, base, components, utilities;

	/* Typed, so the card's height eases and the buttons inside can follow it. */
	@property --tour-height {
		syntax: "<length>";
		inherits: true;
		initial-value: 0px;
	}

	@layer components {
		.tour-backdrop,
		.tour-spotlight,
		.tour-guard,
		.tour-positioner {
			--tour-z-index: 60;
			--travel: var(--duration-overlay);
			z-index: calc(var(--tour-layer) + var(--tour-z-index));
		}
		.tour-backdrop[data-instant],
		.tour-spotlight[data-instant],
		.tour-positioner[data-instant] {
			--travel: 0ms;
		}

		.tour-backdrop {
			position: absolute;
			inset: 0;
			background: color-mix(in oklab, var(--elev-tint) 50%, transparent);
			transition:
				clip-path var(--travel) var(--ease-smooth-out),
				opacity var(--duration-fast) var(--ease-smooth-out),
				visibility var(--duration-fast);
		}
		.tour-backdrop[data-type="dialog"] {
			position: fixed;
			background: var(--scrim);
			backdrop-filter: blur(var(--scrim-blur));
		}
		.tour-spotlight {
			position: absolute;
			pointer-events: none;
			box-shadow: 0 0 0 2px color-mix(in oklab, var(--white) 60%, transparent);
			transition:
				left var(--travel) var(--ease-smooth-out),
				top var(--travel) var(--ease-smooth-out),
				width var(--travel) var(--ease-smooth-out),
				height var(--travel) var(--ease-smooth-out),
				border-radius var(--travel) var(--ease-smooth-out),
				opacity var(--duration-fast) var(--ease-smooth-out),
				visibility var(--duration-fast);
		}
		.tour-backdrop[data-state="closed"],
		.tour-spotlight[data-state="closed"],
		.tour-card[data-state="closed"] {
			opacity: 0;
			visibility: hidden;
		}
		.tour-backdrop[data-ending],
		.tour-spotlight[data-ending],
		.tour-arrow[data-ending] {
			opacity: 0;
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

		.tour-positioner {
			position: absolute;
			top: 0;
			left: 0;
			isolation: isolate;
			min-width: max-content;
			height: var(--tour-fit, auto);
			transition: transform var(--travel) var(--ease-smooth-out);
		}
		.tour-positioner[data-type="dialog"] {
			position: fixed;
			inset: 0;
			height: auto;
			transform: none !important;
			display: grid;
			place-items: center;
			padding: 1rem;
			pointer-events: none;
		}

		.tour-card {
			position: relative;
			transition:
				opacity var(--duration-fast) var(--ease-smooth-out),
				scale var(--duration-fast) var(--ease-smooth-out),
				visibility var(--duration-fast);
		}
		.tour-card[data-fit] {
			--tour-height: var(--tour-fit);
			height: var(--tour-height);
		}
		.tour-card[data-eased] {
			transition:
				--tour-height var(--duration-overlay) var(--ease-smooth-out),
				opacity var(--duration-fast) var(--ease-smooth-out),
				scale var(--duration-fast) var(--ease-smooth-out),
				visibility var(--duration-fast);
		}
		/* The card closes in on the check. Its words keep their width, so they fade without rewrapping. */
		.tour-card[data-ending] {
			--tour-height: 5.5rem;
			width: 5.5rem !important;
			margin-inline: auto;
			transition:
				--tour-height var(--duration-slow) var(--ease-smooth-out),
				width var(--duration-slow) var(--ease-smooth-out);
		}
		.tour-card[data-side="bottom"] {
			transform-origin: var(--tour-arrow) top;
		}
		.tour-card[data-side="top"] {
			transform-origin: var(--tour-arrow) bottom;
		}
		.tour-card[data-side="left"] {
			transform-origin: right var(--tour-arrow);
		}
		.tour-card[data-side="right"] {
			transform-origin: left var(--tour-arrow);
		}
		@starting-style {
			.tour-backdrop:not([data-carried]),
			.tour-spotlight:not([data-carried]),
			.tour-arrow {
				opacity: 0;
			}
			.tour-card[data-state="open"]:not([data-carried]) {
				opacity: 0;
				scale: var(--scale-medium);
			}
		}

		/* A square on its corner, centred on the card's edge. Its two outer sides carry the ring. */
		.tour-arrow {
			position: absolute;
			width: 12px;
			height: 12px;
			margin: -6px;
			transition:
				translate var(--travel) var(--ease-smooth-out),
				opacity var(--duration-fast) var(--ease-smooth-out);
		}
		.tour-card:is([data-side="top"], [data-side="bottom"]) > .tour-arrow {
			left: 0;
			translate: var(--tour-arrow) 0;
		}
		.tour-card:is([data-side="left"], [data-side="right"]) > .tour-arrow {
			top: 0;
			translate: 0 var(--tour-arrow);
		}
		.tour-card[data-side="bottom"] > .tour-arrow {
			top: 0;
			rotate: 45deg;
		}
		.tour-card[data-side="top"] > .tour-arrow {
			top: 100%;
			rotate: 225deg;
		}
		.tour-card[data-side="right"] > .tour-arrow {
			left: 0;
			rotate: -45deg;
		}
		.tour-card[data-side="left"] > .tour-arrow {
			left: 100%;
			rotate: 135deg;
		}

		@media (max-width: 639px) {
			.tour-positioner {
				position: fixed !important;
				inset: auto 0 0 0 !important;
				transform: none !important;
				translate: none !important;
				min-width: 0 !important;
				width: auto !important;
				height: auto !important;
				display: block !important;
				padding: 0.75rem 0.75rem calc(0.75rem + env(safe-area-inset-bottom));
			}
			.tour-card {
				transform-origin: bottom !important;
			}
			.tour-arrow {
				display: none;
			}
		}
		/* The fades stay. Nothing moves. */
		@media (prefers-reduced-motion: reduce) {
			.tour-backdrop,
			.tour-spotlight,
			.tour-card,
			.tour-arrow {
				scale: none !important;
				transition: opacity var(--duration-fast) var(--ease-smooth-out) !important;
			}
			.tour-positioner {
				transition: none !important;
			}
		}
	}
</style>
