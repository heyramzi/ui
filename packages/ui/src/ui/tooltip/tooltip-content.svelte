<script lang="ts" module>
	/** A small popover, where shadcn's is a dark label. */
	const SHAPE =
		"drop:inline-flex drop:items-center drop:gap-1.5 rounded-lg bg-popover px-2.5 text-popover-foreground shadow-edge-raised outline-none select-none";

	/** The motion a tooltip has on top of a popup's own: it opens on a delay. */
	const DELAYED =
		"drop:data-[state=delayed-open]:animate-in drop:data-[state=delayed-open]:fade-in-0 drop:data-[state=delayed-open]:zoom-in-95";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { TooltipContent as RawContent } from "#src/shadcn/tooltip/index.js";
	import { POPUP_MOTION } from "#src/ui/popup-motion.js";

	// Named, or the packed types can't spell out the raw part's props.
	interface Props extends Omit<ComponentProps<typeof RawContent>, "arrowClasses"> {}

	let {
		ref = $bindable(null),
		class: className,
		sideOffset = 6,
		// 8px between the tooltip and the window's edge, as every other popup keeps.
		collisionPadding = 8,
		...restProps
	}: Props = $props();
</script>

<!-- No arrow: hidden, it measures 0, so it moves nothing either. -->
<RawContent
	bind:ref
	{sideOffset}
	{collisionPadding}
	role="tooltip"
	arrowClasses="hidden"
	class={[
		POPUP_MOTION,
		DELAYED,
		"drop:origin-(--bits-tooltip-content-transform-origin)",
		SHAPE,
		className,
	]}
	{...restProps}
/>
