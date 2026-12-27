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
		buttonVariants({ variant: "ghost" }),
		"flex size-(--cell-size) gap-1 p-0 leading-none font-normal",
		"dark:hover:text-accent-foreground dark:data-[selected]:hover:bg-accent/50",
		className,
	]}
	{...restProps}
/>
