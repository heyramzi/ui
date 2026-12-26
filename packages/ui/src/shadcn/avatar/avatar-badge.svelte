<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn, type WithElementRef } from "#src/lib/utils.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLSpanElement>> = $props();
</script>

<span
	bind:this={ref}
	data-slot="avatar-badge"
	class={cn(
		"bg-primary text-primary-foreground ring-card absolute right-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-blend-color ring-2 select-none",
		"group-data-[size=xs]/avatar:size-2 group-data-[size=xs]/avatar:[&>svg]:hidden",
		"group-data-[size=sm]/avatar:size-2 group-data-[size=sm]/avatar:[&>svg]:hidden",
		// A badge with an icon grows to hold it at 12px, the smallest size on the icon scale.
		"group-data-[size=default]/avatar:size-2.5 group-data-[size=default]/avatar:has-[>svg]:size-3.5 group-data-[size=default]/avatar:[&>svg]:size-3",
		"group-data-[size=lg]/avatar:size-3 group-data-[size=lg]/avatar:has-[>svg]:size-4 group-data-[size=lg]/avatar:[&>svg]:size-3",
		className,
	)}
	{...restProps}
>
	{@render children?.()}
</span>
