<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn, type WithElementRef } from "#src/lib/utils.js";

	let {
		ref = $bindable(null),
		class: className,
		as = "div",
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLElement>> & {
		/** The level of a real section title. Without one, a page of cards has no headings for a
		 * screen reader (WCAG 2.4.6). */
		as?: "div" | "h2" | "h3" | "h4" | "h5" | "h6";
	} = $props();
</script>

<!-- The one piece of Card that isn't shadcn's, because its title is a div and takes no other tag.
     A role would name it to a screen reader, but apps style and look up `h2` by its tag. -->
<svelte:element
	this={as}
	bind:this={ref}
	data-slot="card-title"
	class={cn("text-base leading-normal font-medium group-data-[size=sm]/card:text-sm", className)}
	{...restProps}
>
	{@render children?.()}
</svelte:element>
