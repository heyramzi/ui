<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { slidingPill } from "#src/lib/sliding-pill.js";
	import { PaginationContent as Raw } from "#src/shadcn/pagination/index.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<Raw
	bind:ref
	class={[
		"group/pagination relative isolate min-w-0 any-pointer-coarse:gap-0 sm:any-pointer-coarse:gap-1",
		className,
	]}
	{...restProps}
>
	<!-- The current-page mark, behind the numbers. Until it has measured, the link draws its own. -->
	<li
		aria-hidden="true"
		role="presentation"
		data-slot="pagination-mark"
		class="pointer-events-none absolute top-(--pill-top) left-0 -z-1 h-(--pill-height) w-0 rounded-lg border border-border bg-card opacity-0 shadow-btn transition-[transform,opacity] duration-[var(--duration-fast)] ease-[var(--ease-smooth-out)] motion-reduce:transition-opacity dark:border-input dark:bg-input/30"
		{@attach slidingPill}
	></li>
	{@render children?.()}
</Raw>
