<script lang="ts">
	import { Pagination as PaginationPrimitive } from "bits-ui";
	import { buttonVariants, type ButtonSize } from "#src/shadcn/button/index.js";
	import { cn } from "#src/lib/utils.js";
	let {
		ref = $bindable(null),
		class: className,
		size = "default",
		isActive,
		page,
		children,
		...restProps
	}: PaginationPrimitive.PageProps & {
		size?: ButtonSize;
		isActive: boolean;
	} = $props();
</script>

{#snippet Fallback()}
	{page.value}
{/snippet}

<PaginationPrimitive.Page
	bind:ref
	{page}
	aria-current={isActive ? "page" : undefined}
	data-slot="pagination-link"
	data-active={isActive}
	data-size={size}
	class={cn(
		buttonVariants({ size, icon: true, variant: isActive ? "outline" : "ghost" }),
		// The sliding mark draws the current page's surface, so the link gives up its own.
		isActive &&
			"group-data-[pill=on]/pagination:border-transparent! group-data-[pill=on]/pagination:bg-transparent! not-focus-visible:group-data-[pill=on]/pagination:shadow-none!",
		className
	)}
	{...restProps}
>
	{#if children}
		{@render children?.()}
	{:else}
		{@render Fallback()}
	{/if}
</PaginationPrimitive.Page>
