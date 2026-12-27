<script lang="ts" module>
	/** 14px around 10px rows inside a 4px inset, so the corners run concentric. */
	const SHAPE =
		"drop:ring-1 drop:ring-foreground/10 drop:shadow-md rounded-xl shadow-edge-raised [&_[data-select-viewport]]:p-1";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { SelectContent as RawContent } from "#src/shadcn/select/index.js";
	import { POPUP_MOTION } from "#src/ui/popup-motion.js";

	let {
		ref = $bindable(null),
		class: className,
		// 8px between the list and the viewport edge, as the dropdown and popover keep.
		collisionPadding = 8,
		...restProps
	}: ComponentProps<typeof RawContent> = $props();
</script>

<RawContent
	bind:ref
	{collisionPadding}
	class={[
		POPUP_MOTION,
		"drop:origin-(--bits-select-content-transform-origin)",
		SHAPE,
		"isolate max-w-[calc(100vw-1rem)] overscroll-contain",
		className,
	]}
	{...restProps}
/>
