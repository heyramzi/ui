<script lang="ts">
	import { getContext, setContext, untrack, type Snippet } from "svelte";
	import type { DeckController, SlideEntry } from "#src/slides/deck-controller.svelte.js";
	import { slideName } from "#src/slides/labels.js";
	import {
		DECK_KEY,
		SLIDE_KEY,
		type SlideAlign,
		type SlideContext,
		type SlideNotes,
	} from "#src/slides/types.js";

	interface Props {
		/** Accessible name, read after "Slide 3 of 12". */
		label?: string;
		/** Speaker notes for the presenter view. */
		notes?: SlideNotes;
		/** Skipped by paging and left out of the overview and print. */
		hidden?: boolean;
		/** `center` (default), `start`, or `bare` to lay the canvas out yourself. */
		align?: SlideAlign;
		class?: string;
		style?: string;
		children?: Snippet;
	}

	let {
		label,
		notes,
		hidden = false,
		align = "center",
		class: className,
		style,
		children,
	}: Props = $props();

	const deck = getContext<DeckController | undefined>(DECK_KEY);
	if (!deck) throw new Error("<Slide> must be rendered inside <Deck>.");

	let el = $state<HTMLElement | null>(null);
	let steps = $state(0);
	/* Fragments per step, so one leaving doesn't drop a step another still asks for. */
	const counts = new Map<number, number>();

	const entry: SlideEntry = {
		id: Symbol("slide"),
		get steps() {
			return steps;
		},
		get hidden() {
			return hidden;
		},
		get label() {
			return label;
		},
		get notes() {
			return notes;
		},
		get el() {
			return el;
		},
	};

	$effect(() => deck.register(entry));

	const served = untrack(() => deck.serve(hidden));
	const index = $derived(deck.live ? deck.entries.indexOf(entry) : served);
	const active = $derived(
		index >= 0 && index === (deck.live ? deck.position.index : deck.options.index),
	);
	const box = $derived(deck.boxOf(index));
	const order = $derived(deck.live ? Math.max(0, deck.visible.indexOf(index)) : served);

	/* A slide that is leaving keeps the step it left at, so its fragments don't vanish mid-fade. */
	let held = $state(0);
	$effect.pre(() => {
		if (active) held = deck.position.step;
	});

	/* Too much text scrolls, and the arrows reach the rest of it only if the slide takes focus. */
	let surface = $state<HTMLElement | null>(null);
	let scrolls = $state(false);
	$effect(() => {
		if (!surface || !active || align === "bare") return;
		const box = surface;
		const observer = new ResizeObserver(() => (scrolls = box.scrollHeight > box.clientHeight + 1));
		for (const part of [box, ...box.children]) observer.observe(part);
		return () => observer.disconnect();
	});

	const recount = () => (steps = counts.size ? Math.max(...counts.keys()) : 0);

	setContext<SlideContext>(SLIDE_KEY, {
		shown: (step) => deck.revealAll || step <= (active ? deck.position.step : held),
		join(step) {
			const order = counts.get(step) ?? 0;
			counts.set(step, order + 1);
			recount();
			return {
				order,
				leave() {
					const left = (counts.get(step) ?? 1) - 1;
					if (left <= 0) counts.delete(step);
					else counts.set(step, left);
					recount();
				},
			};
		},
	});

	/* A View Transition needs one element per name, so only the active slide holds its morph names. */
	$effect(() => {
		const names = el?.querySelectorAll<HTMLElement>("[data-morph]") ?? [];
		for (const node of names)
			node.style.viewTransitionName = active ? (node.dataset.morph ?? "") : "";
	});

	/* A slide renders before the ones after it, so the served page can't say "of 5" yet. */
	const name = $derived(
		deck.live ? slideName(deck.labels, order + 1, deck.visible.length, label) : label,
	);
</script>

<section
	bind:this={el}
	class={["slide", className]}
	style:--slide-w="{deck.canvas.w}px"
	style:--slide-h="{deck.canvas.h}px"
	style:--slide-scale={box?.scale}
	style:--i={order}
	style:transform={box ? `translate3d(${box.x}px, ${box.y}px, 0) scale(${box.scale})` : undefined}
	{style}
	{hidden}
	data-active={active}
	role="group"
	aria-roledescription={deck.labels.slideRole}
	aria-label={name}
	aria-hidden={!active}
	inert={!active || deck.overview}
>
	<div
		bind:this={surface}
		class="slide__surface"
		data-align={align}
		tabindex={scrolls ? 0 : undefined}
	>
		{@render children?.()}
	</div>
</section>

<style>
	@layer theme, base, components, utilities;

	@layer components {
		/* The box is a full canvas, moved and scaled from its top-left. */
		.slide {
			position: absolute;
			top: 0;
			left: 0;
			z-index: 1;
			width: var(--slide-w);
			height: var(--slide-h);
			transform-origin: 0 0;
			visibility: hidden;
			/* The old slide stays drawn for the length of the enter animation. */
			transition: visibility 0s linear var(--deck-t-slide);
		}
		.slide[hidden] {
			display: none;
		}
		/* The served page, before any script measures the stage: the same fit in CSS, so the first
		   slide is there from the first paint. `tan(atan2())` turns two lengths into a scale. */
		:global(.deck[data-served]) .slide {
			--fit: min(tan(atan2(100cqw, var(--slide-w))), tan(atan2(100cqh, var(--slide-h))));

			transform: translate(
					calc((100cqw - var(--slide-w) * var(--fit)) / 2),
					calc((100cqh - var(--slide-h) * var(--fit)) / 2)
				)
				scale(var(--fit));
		}
		.slide[data-active="true"] {
			z-index: 2;
			visibility: visible;
			transition-delay: 0s;
		}

		/* The ground covers the old slide at once and only the words arrive: a cross-fade drew two
		   slides' words over each other. */
		:global(.deck:not([data-view="overview"], [data-zoom])) .slide[data-active="true"] {
			background: var(--deck-bg);
		}

		/*
		 * The overview shows every slide. Opening and closing move them as one rigid grid, like a
		 * camera pulling back or pushing in, so no slide gets its own delay.
		 */
		:global(.deck[data-view="overview"]) .slide,
		:global(.deck[data-zoom]) .slide {
			visibility: visible;
			transition-delay: 0s;
		}
		:global(.deck[data-zoom="run"]) .slide {
			transition:
				visibility 0s,
				transform var(--deck-t-zoom) var(--deck-ease);
		}

		.slide__surface {
			position: relative;
			box-sizing: border-box;
			width: 100%;
			height: 100%;
			overflow: hidden;
			color: var(--deck-fg);
			background: var(--deck-bg);
			font-family: var(--deck-font);
			animation: var(--deck-t-slide) var(--deck-ease) backwards;
		}
		/* Framed on one slide the grid looks like that slide, so it keeps a slide's square corners. */
		:global(.deck[data-view="overview"]:not([data-zoom="hold"])) .slide__surface {
			/* Design px, so divide by the scale to get the same corner on every thumbnail. */
			border-radius: calc(10px / var(--slide-scale, 1));
			box-shadow: 0 0 0 calc(1px / var(--slide-scale, 1)) var(--deck-line);
		}
		:global(.deck[data-zoom="run"]) .slide__surface {
			transition:
				border-radius var(--deck-t-zoom) var(--deck-ease),
				box-shadow var(--deck-t-zoom) var(--deck-ease);
		}

		.slide__surface[data-align="center"],
		.slide__surface[data-align="start"] {
			display: flex;
			flex-direction: column;
			/* Too much text keeps its first line and scrolls, where plain centring cut both ends. */
			justify-content: safe center;
			overflow: hidden auto;
			overflow-wrap: anywhere;
			padding: var(--deck-pad);
		}
		/* On a layer above, like the deck's own ring, since the words scroll under it. */
		.slide__surface:focus-visible {
			outline: none;
			box-shadow: none;
		}
		.slide:has(> .slide__surface:focus-visible)::after {
			position: absolute;
			inset: calc(3px / var(--slide-scale, 1));
			border-radius: calc(8px / var(--slide-scale, 1));
			box-shadow: var(--ring-focus);
			content: "";
			pointer-events: none;
		}
		.slide__surface[data-align="center"] {
			align-items: center;
			text-align: center;
		}
	}
</style>
