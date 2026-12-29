<script lang="ts">
	import { Toolbar } from "bits-ui";
	import {
		CaretLeft,
		CaretRight,
		CornersIn,
		CornersOut,
		PresentationChart,
		SquaresFour,
	} from "phosphor-svelte";
	import type { Component } from "svelte";
	import type { DeckController } from "#src/slides/deck-controller.svelte.js";
	import { Button } from "#src/ui/button/index.js";

	interface Props {
		deck: DeckController;
		isFullscreen: boolean;
		/** Shown only when the deck has somewhere to open the presenter view. */
		onPresenter?: () => void;
		/** Shown only where the browser can fill the screen. */
		onFullscreen?: () => void;
	}

	let { deck, isFullscreen, onPresenter, onFullscreen }: Props = $props();

	/* 32px for a mouse. Under a finger 36 by 44, and Button's own hit area makes it 44 tall. */
	const SIZE = "size-8 any-pointer-coarse:h-9 any-pointer-coarse:w-11 [&_svg]:size-4";
	const PRESSED =
		"aria-pressed:bg-(--deck-accent) aria-pressed:text-(--deck-on-accent) aria-pressed:hover:bg-(--deck-accent) aria-pressed:hover:text-(--deck-on-accent) forced-colors:aria-pressed:bg-[Highlight]! forced-colors:aria-pressed:text-[HighlightText]! forced-colors:aria-pressed:forced-color-adjust-none";
</script>

<!-- `aria-disabled`, not `disabled`: a native one drops focus on the last slide, and the arrow keys with it. -->
{#snippet button(
	Icon: Component,
	label: string,
	onclick: () => void,
	{ disabled = false, pressed }: { disabled?: boolean; pressed?: boolean } = {},
)}
	<Toolbar.Button
		{onclick}
		aria-disabled={disabled || undefined}
		aria-label={label}
		aria-pressed={pressed}
	>
		{#snippet child({ props })}
			<Button
				{...props}
				variant="ghost"
				size="sm"
				icon
				class={[SIZE, PRESSED, "aria-disabled:hover:bg-transparent"]}
			>
				<Icon aria-hidden="true" />
			</Button>
		{/snippet}
	</Toolbar.Button>
{/snippet}

<!-- The arrows are the toolbar's while a control has focus, so they move along it, not the deck. -->
<Toolbar.Root>
	{#snippet child({ props })}
		<div {...props} class="deck__controls deck__chrome">
			{@render button(CaretLeft, deck.labels.previous, () => deck.prev(), {
				disabled: deck.atStart,
			})}
			<span class="deck__counter" aria-hidden="true">{deck.ordinal.n} / {deck.ordinal.of}</span>
			{@render button(CaretRight, deck.labels.next, () => deck.next(), { disabled: deck.atEnd })}
			<span class="deck__divider" aria-hidden="true"></span>
			{@render button(SquaresFour, deck.labels.overview, () => deck.toggleOverview(), {
				pressed: deck.overview,
			})}
			{#if onPresenter}
				{@render button(PresentationChart, deck.labels.presenter, onPresenter)}
			{/if}
			{#if onFullscreen}
				{@render button(
					isFullscreen ? CornersIn : CornersOut,
					deck.labels.fullscreen,
					onFullscreen,
				)}
			{/if}
		</div>
	{/snippet}
</Toolbar.Root>

<style>
	@layer theme, base, components, utilities;

	@layer components {
		.deck__controls {
			/* The kit's Button reads the page's colours, and a dark deck can sit on a light page. */
			--foreground: var(--deck-fg);
			--color-foreground: var(--deck-fg);

			position: absolute;
			right: 12px;
			bottom: 14px;
			z-index: 5;
			display: flex;
			align-items: center;
			gap: 2px;
			padding: 4px;
			color: var(--deck-fg);
			background: color-mix(in srgb, var(--deck-bg) 72%, transparent);
			border: 1px solid var(--deck-line);
			border-radius: var(--radius-xl, 14px);
			backdrop-filter: blur(var(--blur-large, 8px));
			/* At rest the counter still reads 4.5:1 on a light or dark deck; 0.55 was 3.1:1. */
			opacity: 0.7;
			transition: opacity var(--deck-t-quick) var(--deck-ease);
		}
		.deck__controls:focus-within {
			opacity: 1;
		}
		@media (hover: hover) and (pointer: fine) {
			.deck__controls:hover {
				opacity: 1;
			}
		}
		.deck__counter {
			min-width: 52px;
			font: 500 12px/1 var(--deck-font);
			font-variant-numeric: tabular-nums;
			text-align: center;
		}
		.deck__divider {
			width: 1px;
			height: 16px;
			margin: 0 4px;
			background: var(--deck-line);
		}

		@media (hover: none) {
			.deck__controls {
				opacity: 0.9;
			}
		}
		/* On a small deck the controls drop the extras, so they don't cover the slide. */
		@container (max-width: 520px) {
			.deck__controls {
				right: 6px;
				padding: 2px;
			}
			.deck__counter,
			.deck__divider {
				display: none;
			}
		}
	}
</style>
