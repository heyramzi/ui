<script lang="ts" module>
	/** A plain box: shadcn's column with its 16px gap would respace every popover we have. */
	const SHAPE =
		"drop:flex drop:flex-col drop:gap-4 drop:ring-1 drop:ring-foreground/10 drop:shadow-md rounded-2xl shadow-edge-raised";

	/** It scrolls inside itself when the window is shorter than it is. */
	const FIT =
		"max-h-[var(--bits-floating-available-height,100svh)] max-w-[calc(100vw-1rem)] overflow-y-auto overscroll-contain";
</script>

<script lang="ts">
	import { tick, type ComponentProps } from "svelte";
	import { PopoverContent as RawContent } from "#src/shadcn/popover/index.js";
	import { POPUP_MOTION } from "#src/ui/popup-motion.js";
	import { popupSide } from "#src/ui/popup-side.svelte.js";

	// Named, or the packed types can't spell out the raw part's props.
	interface Props extends ComponentProps<typeof RawContent> {}

	let {
		ref = $bindable(null),
		class: className,
		side,
		// floating-ui shifts a popover back into view with no gutter, so one in a right-hand column
		// sat on the window's edge and read as cut off. 8px is the smallest gap that reads as one.
		collisionPadding = 8,
		...restProps
	}: Props = $props();

	const placed = popupSide(() => side);

	// The panel takes the focus and bits-ui gives it no name, so a screen reader only said
	// "dialog". It borrows its trigger's name, unless the caller wrote one.
	let trigger = $state<string>();
	$effect(() => {
		const id = ref?.id;
		if (!id) return;
		void tick().then(() => {
			trigger = document.querySelector(`[aria-controls="${CSS.escape(id)}"]`)?.id;
		});
	});
	const named = $derived(restProps["aria-label"] ? undefined : trigger);
</script>

<RawContent
	bind:ref
	side={placed.current}
	{collisionPadding}
	aria-labelledby={named}
	class={[
		POPUP_MOTION,
		"drop:origin-(--bits-popover-content-transform-origin)",
		SHAPE,
		FIT,
		className,
	]}
	{...restProps}
/>
