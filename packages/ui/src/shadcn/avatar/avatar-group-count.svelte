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

<div
	bind:this={ref}
	data-slot="avatar-group-count"
	class={cn(
		"bg-[color-mix(in_oklab,var(--color-foreground)_5%,var(--color-muted))] text-muted-foreground size-8 rounded-full group-has-data-[size=xs]/avatar-group:size-5 group-has-data-[size=xs]/avatar-group:[&>svg]:size-3 group-has-data-[size=lg]/avatar-group:size-10 group-has-data-[size=sm]/avatar-group:size-6 [&>svg]:size-4 group-has-data-[size=lg]/avatar-group:[&>svg]:size-5 group-has-data-[size=sm]/avatar-group:[&>svg]:size-3 ring-card relative flex shrink-0 items-center justify-center ring-2 group-has-data-[size=xs]/avatar-group:ring-1",
		// The same text as the initials beside it, and an app's own text size still wins.
		"[:where(&)]:text-sm group-has-data-[size=sm]/avatar-group:[:where(&)]:text-xs group-has-data-[size=xs]/avatar-group:[:where(&)]:text-2xs",
		className,
	)}
	{...restProps}
>
	{@render children?.()}
</div>
