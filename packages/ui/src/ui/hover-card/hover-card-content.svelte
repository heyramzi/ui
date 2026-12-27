<script lang="ts" module>
	/** The card's text keeps the size of the page around it. */
	const SHAPE =
		"drop:ring-1 drop:ring-foreground/10 drop:shadow-md drop:text-sm mt-3 rounded-2xl shadow-edge-raised";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { HoverCardContent as RawContent } from "#src/shadcn/hover-card/index.js";
	import { POPUP_MOTION } from "#src/ui/popup-motion.js";

	let {
		ref = $bindable(null),
		class: className,
		// Above its trigger, where shadcn's opens below.
		side = "top",
		...restProps
	}: ComponentProps<typeof RawContent> = $props();
</script>

<RawContent
	bind:ref
	{side}
	class={[
		POPUP_MOTION,
		"drop:origin-(--bits-link-preview-content-transform-origin)",
		SHAPE,
		className,
	]}
	{...restProps}
/>
