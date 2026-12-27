<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn, type WithElementRef } from "#src/lib/utils.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> = $props();
</script>

<!-- The scrolling middle of a sheet, padded like the header and footer so the three
     share one left edge. It takes the height the header and footer leave. Each margin only
     cancels the sheet's 16px gap, so the fields slide under the title and the footer. -->
<div
	bind:this={ref}
	data-slot="sheet-body"
	class={cn(
		"-mt-4 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-4 has-[+[data-slot=sheet-footer]]:-mb-4",
		className,
	)}
	{...restProps}
>
	{@render children?.()}
</div>
