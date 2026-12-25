<script lang="ts">
	import { slidingPill } from "#src/lib/sliding-pill.js";
	import { cn, type WithElementRef } from "#src/lib/utils.js";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLUListElement>> = $props();
</script>

<ul
	bind:this={ref}
	data-slot="pagination-content"
	class={cn("group/pagination relative isolate gap-1 flex items-center", className)}
	{...restProps}
>
	<!-- The current-page mark, behind the numbers. Until it has measured, the link draws its own. -->
	<li
		aria-hidden="true"
		role="presentation"
		data-slot="pagination-mark"
		class="border-border bg-card shadow-btn dark:bg-input/30 dark:border-input pointer-events-none absolute top-(--pill-top) left-0 -z-1 h-(--pill-height) w-0 rounded-lg border opacity-0 transition-[transform,opacity] duration-[var(--duration-fast)] ease-[var(--ease-smooth-out)] motion-reduce:transition-opacity"
		{@attach slidingPill}
	></li>
	{@render children?.()}
</ul>
