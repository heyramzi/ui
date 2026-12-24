<script lang="ts">
	import type { HTMLTableAttributes } from "svelte/elements";
	import { cn, type WithElementRef } from "#src/lib/utils.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLTableAttributes> = $props();

	// WHY: Safari never focuses a scroller by itself, so a keyboard couldn't reach the hidden
	// columns. A table that fits gets no tab stop.
	function tabStopWhileScrolling(box: HTMLElement) {
		const sync = () => {
			if (box.scrollWidth > box.clientWidth) box.tabIndex = 0;
			else box.removeAttribute("tabindex");
		};
		const sizes = new ResizeObserver(sync);
		sizes.observe(box);
		for (const table of box.children) sizes.observe(table);
		return () => sizes.disconnect();
	}
</script>

<div
	data-slot="table-container"
	class="relative w-full overflow-x-auto overscroll-x-contain outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
	{@attach tabStopWhileScrolling}
>
	<!-- WHY: on a phone a four-column table squeezes every cell to ~90px and the content becomes unreadable rather than merely tight. The floor makes the -->
	<!-- container scroll sideways instead, which keeps each column legible. Unprefixed on purpose: a caller passing its own min-w (tasks-list needs 640px -->
	<!-- for seven columns) replaces this one through tailwind-merge, where a max-sm: default would instead win over it and shrink the table. A genuinely narrow table opts out with min-w-0. -->
	<table
		bind:this={ref}
		data-slot="table"
		class={cn("w-full min-w-[34rem] caption-bottom text-sm", className)}
		{...restProps}
	>
		{@render children?.()}
	</table>
</div>
