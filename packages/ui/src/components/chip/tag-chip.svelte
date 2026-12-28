<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import { X } from "phosphor-svelte";
	import type { TransitionConfig } from "svelte/transition";
	import { cn } from "#src/lib/utils.js";
	import { focusNeighbour } from "#src/lib/focus.js";
	import { tokenMs } from "#src/lib/motion.js";
	import { Button } from "#src/ui/button/index.js";

	interface Props extends Omit<HTMLAttributes<HTMLSpanElement>, "class" | "children"> {
		/** A leading mark: a tag icon, a colour dot, an avatar. */
		icon?: Snippet;
		/** Shows a remove button after the label. */
		onRemove?: () => void;
		/** The remove button's accessible name. */
		removeLabel?: string;
		/**
		 * False keeps the remove button out of the tab order and stops it taking focus on press,
		 * for a chip inside a field whose input owns the keyboard (Backspace removes).
		 */
		removeFocusable?: boolean;
		children?: Snippet;
		class?: string;
	}

	let {
		icon,
		onRemove,
		removeLabel = "Remove",
		removeFocusable = true,
		children,
		class: className,
		...restProps
	}: Props = $props();

	// Only a chip that can be removed joins and leaves a list. The rest are labels, and hold nothing up.
	function enter(chip: HTMLElement): TransitionConfig {
		if (!onRemove) return { duration: 0 };
		chip.dataset.chip = "entering";
		void chip.offsetWidth;
		delete chip.dataset.chip;
		return { duration: 0 };
	}

	/** Svelte keeps the chip in the page for as long as the CSS takes to fade it, then close its gap. */
	function leave(chip: HTMLElement): TransitionConfig {
		const duration = tokenMs(chip, "--chip-fade", 0) + tokenMs(chip, "--chip-fold", 0);
		if (!onRemove || !duration) return { duration: 0 };
		const row = chip.parentElement;
		if (row) {
			const buttons = row.querySelectorAll<HTMLElement>("[data-slot=tag-chip] button");
			focusNeighbour([...buttons].filter((b) => chip.contains(b) || !b.closest("[inert]")));
			chip.style.setProperty("--chip-gap", getComputedStyle(row).columnGap);
		}
		// A width of auto has nothing to animate from, so it's pinned first.
		chip.style.setProperty("--chip-width", `${chip.offsetWidth}px`);
		chip.dataset.chip = "pinned";
		void chip.offsetWidth;
		chip.dataset.chip = "leaving";
		return { duration };
	}
</script>

<!-- A tag is a label the user wrote, not a state, so it's a bordered grey rectangle at the chip
     radius and never a pill (DESIGN.md rules 2 and 15). -->
<span
	data-slot="tag-chip"
	in:enter
	out:leave
	class={cn(
		"tag-chip inline-flex h-5 max-w-full shrink-0 items-center gap-1 rounded-sm border border-border bg-muted/60 px-1.5 text-xs text-foreground",
		"[&>svg]:size-3 [&>svg]:shrink-0 [&>svg]:text-muted-foreground",
		// The margin keeps wrapped rows 44px apart under a thumb, or one cross's hit area covers the next.
		onRemove &&
			"pr-0.5 any-pointer-coarse:my-0.5 any-pointer-coarse:h-9 any-pointer-coarse:pr-1 any-pointer-coarse:pl-2",
		className,
	)}
	{...restProps}
>
	{@render icon?.()}
	<span class="min-w-0 truncate">{@render children?.()}</span>
	{#if onRemove}
		<!-- The hit area reaches past the chip: 24px, the pitch of wrapped rows, and 44px under a thumb. -->
		<Button
			variant="ghost"
			size="sm"
			icon
			class="size-4 rounded-sm text-muted-foreground after:size-6 any-pointer-coarse:size-6"
			aria-label={removeLabel}
			tabindex={removeFocusable ? undefined : -1}
			onmousedown={(e) => {
				if (!removeFocusable) e.preventDefault();
			}}
			onclick={onRemove}
		>
			<X aria-hidden="true" class="size-3" weight="bold" />
		</Button>
	{/if}
</span>

<style>
	@layer theme, base, components, utilities;

	@layer components {
		.tag-chip {
			--chip-fade: var(--duration-micro);
			--chip-fold: var(--duration-quick);
			transition: opacity var(--duration-fast) var(--ease-smooth-out);
		}

		.tag-chip:global([data-chip="entering"]) {
			opacity: 0;
			transition: none;
		}

		.tag-chip:global([data-chip="pinned"]) {
			width: var(--chip-width);
		}

		/* Only while it folds: a clipped chip cuts the remove button's hit area and focus ring. */
		.tag-chip:global([data-chip="pinned"]),
		.tag-chip:global([data-chip="leaving"]) {
			overflow: hidden;
		}

		.tag-chip:global([data-chip="leaving"]) {
			opacity: 0;
			transition: opacity var(--chip-fade) var(--ease-smooth-out);
		}

		/* WHY !important: the chip's padding and border are utilities, and they'd hold it 10px wide. */
		@media (prefers-reduced-motion: no-preference) {
			.tag-chip:global([data-chip="leaving"]) {
				width: 0 !important;
				margin-inline-end: calc(var(--chip-gap, 0px) * -1) !important;
				padding-inline: 0 !important;
				border-inline-width: 0 !important;
				transition:
					opacity var(--chip-fade) var(--ease-smooth-out),
					width var(--chip-fold) var(--ease-smooth-out) var(--chip-fade),
					margin var(--chip-fold) var(--ease-smooth-out) var(--chip-fade),
					padding var(--chip-fold) var(--ease-smooth-out) var(--chip-fade),
					border-width var(--chip-fold) var(--ease-smooth-out) var(--chip-fade);
			}
		}

		/* The chip still fades; its gap closes at once. */
		@media (prefers-reduced-motion: reduce) {
			.tag-chip {
				--chip-fold: 0ms;
			}
		}
	}
</style>
