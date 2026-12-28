<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Item as Raw } from "#src/shadcn/item/index.js";
	import { FOCUS_RING } from "#src/ui/focus-ring.js";

	/** Only a row that is itself a link or a button answers. The edge and the ring are one outline, as on a field. */
	const STATES = [
		FOCUS_RING,
		"drop:transition-colors drop:duration-100 drop:[a]:transition-colors drop:[a]:hover:bg-muted drop:focus-visible:border-ring",
		"focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-ring focus-visible:outline-solid",
		"transition-[background-color] duration-quick ease-smooth-out",
		"[&:is(a,button)]:hover:bg-foreground/4 [&:is(a,button)]:active:bg-foreground/8 any-pointer-coarse:[&:is(a,button)]:min-h-11",
		"disabled:pointer-events-none disabled:opacity-50",
		// High contrast mode paints a clear border solid, which boxed every plain row.
		"forced-colors:[&:not([data-variant=outline],[data-variant=muted],:focus-visible)]:border-[color:Canvas]",
	].join(" ");

	/** A long name breaks instead of running under the edge, and the buttons wrap before the text gets thinner than 8rem. */
	const FIT =
		"*:data-[slot=item-content]:wrap-anywhere [&>[data-slot=item-content]:not([data-slot=item-content]+*)]:min-w-[min(8rem,100%)]";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<Raw bind:ref class={["drop:rounded-md rounded-lg", STATES, FIT, className]} {...restProps} />
