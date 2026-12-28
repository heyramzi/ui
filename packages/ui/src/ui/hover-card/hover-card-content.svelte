<script lang="ts" module>
	/** The card's text keeps the size of the page around it. */
	const SHAPE =
		"drop:ring-1 drop:ring-foreground/10 drop:shadow-md drop:text-sm rounded-2xl shadow-edge-raised";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { HoverCardContent as RawContent } from "#src/shadcn/hover-card/index.js";
	import { POPUP_MOTION } from "#src/ui/popup-motion.js";
	import { popupSide } from "#src/ui/popup-side.svelte.js";

	// Named, or the packed types can't spell out the raw part's props.
	interface Props extends ComponentProps<typeof RawContent> {}

	let {
		ref = $bindable(null),
		class: className,
		// Above its trigger, where shadcn's opens below.
		side = "top",
		// 8px between the card and the window's edge, as every other popup keeps.
		collisionPadding = 8,
		...restProps
	}: Props = $props();

	const placed = popupSide(() => side);
</script>

<RawContent
	bind:ref
	side={placed.current}
	{collisionPadding}
	class={[
		POPUP_MOTION,
		"drop:origin-(--bits-link-preview-content-transform-origin)",
		SHAPE,
		className,
	]}
	{...restProps}
/>
