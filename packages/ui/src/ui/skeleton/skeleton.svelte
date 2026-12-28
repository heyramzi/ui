<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Skeleton as RawSkeleton } from "#src/shadcn/skeleton/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawSkeleton> = $props();
</script>

<!-- A foreground wash on light, because `bg-muted` (L 0.94) vanished on the 0.945 canvas.
     High contrast mode drops every fill, so there the shape is an outline. -->
<RawSkeleton
	bind:ref
	class={[
		"rounded-sm bg-foreground/6 motion-reduce:animate-none dark:bg-foreground/12 forced-colors:outline forced-colors:-outline-offset-1 forced-colors:outline-[GrayText]",
		className,
	]}
	{...restProps}
/>
