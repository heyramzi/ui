<script lang="ts">
	import { cn, type WithElementRef } from "#src/lib/utils.js";
	import { menuLabelClass } from "#src/shadcn/dropdown-menu/menu-item.js";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		ref = $bindable(null),
		class: className,
		inset,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> & {
		inset?: boolean;
	} = $props();
</script>

<div
	bind:this={ref}
	data-slot="dropdown-menu-label"
	data-inset={inset}
	class={cn(menuLabelClass, className)}
	{...restProps}
>
	{@render children?.()}
</div>
