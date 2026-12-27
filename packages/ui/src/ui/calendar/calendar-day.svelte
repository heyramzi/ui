<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Day as Raw } from "#src/shadcn/calendar/index.js";
	import { buttonVariants } from "#src/ui/button/button-variants.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<!-- A day is our ghost button at the cell's size, so the button's own box is undone after it. -->
<Raw
	bind:ref
	class={[
		"drop:not-data-selected:hover:bg-accent/50 drop:not-data-selected:hover:text-accent-foreground drop:data-[selected]:hover:text-foreground",
		// A clicked day has focus too, and only the keyboard's shows.
		"drop:focus:border-ring drop:focus:ring-ring/50",
		buttonVariants({ variant: "ghost" }),
		"flex size-(--cell-size) gap-1 p-0 leading-none font-normal any-pointer-coarse:px-0",
		// The picked day stays filled under the pointer, like the main button.
		"data-[selected]:hover:bg-primary/90 data-[selected]:hover:text-primary-foreground",
		"[&[data-today]:not([data-selected])]:hover:bg-foreground/12",
		className,
	]}
	{...restProps}
/>
