<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { AvatarBadge as RawBadge } from "#src/shadcn/avatar/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawBadge> = $props();
</script>

<RawBadge
	bind:ref
	class={[
		"ring-card",
		"group-data-[size=xs]/avatar:size-2 group-data-[size=xs]/avatar:[&>svg]:hidden",
		// A badge with an icon grows to hold it at 12px, the smallest size on the icon scale.
		"group-data-[size=default]/avatar:has-[>svg]:size-3.5 group-data-[size=default]/avatar:[&>svg]:size-3",
		"group-data-[size=lg]/avatar:has-[>svg]:size-4 group-data-[size=lg]/avatar:[&>svg]:size-3",
		// High contrast mode drops the fill and the ring: a solid dot, with a gap round it.
		"forced-colors:bg-[CanvasText]! forced-colors:text-[Canvas]! forced-colors:outline-2 forced-colors:outline-[Canvas]",
		className,
	]}
	{...restProps}
/>
