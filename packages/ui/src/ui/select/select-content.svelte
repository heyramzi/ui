<script lang="ts" module>
	/** The kit's menu motion, in place of shadcn's keyframes, which can't turn back halfway. */
	const MOTION =
		"drop:data-open:animate-in drop:data-closed:animate-out drop:data-closed:fade-out-0 drop:data-open:fade-in-0 drop:data-closed:zoom-out-95 drop:data-open:zoom-in-95 drop:data-[side=bottom]:slide-in-from-top-2 drop:data-[side=left]:slide-in-from-right-2 drop:data-[side=right]:slide-in-from-left-2 drop:data-[side=top]:slide-in-from-bottom-2 drop:duration-100 drop:origin-(--bits-select-content-transform-origin) t-dropdown";

	/** 14px around 10px rows inside a 4px inset, so the corners run concentric. */
	const SHAPE =
		"drop:ring-1 drop:ring-foreground/10 drop:shadow-md rounded-xl shadow-edge-raised [&_[data-select-viewport]]:p-1";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { SelectContent as RawContent } from "#src/shadcn/select/index.js";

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
	class={[MOTION, SHAPE, "isolate max-w-[calc(100vw-1rem)] overscroll-contain", className]}
	{...restProps}
/>
