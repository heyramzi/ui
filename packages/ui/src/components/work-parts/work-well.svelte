<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "#src/lib/utils.js";

	interface Props extends HTMLAttributes<HTMLDivElement> {
		/** Any CSS colour. Tints the well only while something is held over it. */
		hue?: string;
		/** Something is held over the well. */
		active?: boolean;
		/**
		 * The well scrolls its own cards. Off, it grows with them and only clips its corners, so a
		 * sticky head inside sticks to the scroller outside. Its fill is then opaque for the head to
		 * inherit, and the content sets its own padding.
		 */
		scrolls?: boolean;
		children: Snippet;
		class?: string;
	}

	let {
		hue,
		active = false,
		scrolls = true,
		children,
		class: className,
		...rest
	}: Props = $props();

	// A well rests grey. Its hue shows only while a card is held over it. Mixed in oklab: grey counts
	// as hue 0 in oklch, so 8% of blue came out pink.
	let style = $derived(
		hue && active
			? `background: color-mix(in oklab, ${hue} 8%, var(--color-muted)); outline-color: color-mix(in oklch, ${hue} 30%, transparent);`
			: undefined,
	);
</script>

<!-- The grey well white cards sit in. Card radius plus its padding takes the next step up:
     radius-xl cards, 6px in, a radius-2xl well (DESIGN rule 14). -->
<div
	{...rest}
	class={cn(
		"flex min-h-0 flex-col rounded-2xl outline-1 outline-transparent -outline-offset-1 transition-[background-color,outline-color] duration-quick ease-smooth-out",
		scrolls
			? "gap-1.5 overflow-x-hidden overflow-y-auto bg-muted/70 p-1.5 dark:bg-muted/60"
			: "overflow-clip bg-[color-mix(in_oklab,var(--color-muted)_70%,var(--color-card))] dark:bg-[color-mix(in_oklab,var(--color-muted)_60%,var(--color-card))]",
		className,
	)}
	{style}
>
	{@render children()}
</div>
