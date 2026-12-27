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

<!-- The fields between the header and the footer, and the part that scrolls when they don't fit.
     Each padding only cancels a margin: the fields line up with the title, no focus ring is cut, and
     they slide under the footer. That's the content's 16px gap, plus the 8px over a band. -->
<div
	bind:this={ref}
	data-slot="dialog-body"
	class={cn(
		"-mx-(--dialog-pad) -mt-1 -mb-4 flex min-h-0 min-w-0 flex-col gap-4 overflow-y-auto overscroll-contain px-(--dialog-pad) pt-1 pb-4 has-[+[data-band]]:-mb-6 has-[+[data-band]]:pb-6",
		className,
	)}
	{...restProps}
>
	{@render children?.()}
</div>
