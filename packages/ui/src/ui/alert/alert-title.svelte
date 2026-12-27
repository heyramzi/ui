<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { AlertTitle as Raw } from "#src/shadcn/alert/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<Raw
	bind:ref
	class={[
		"drop:[&_a]:underline drop:[&_a]:underline-offset-3 drop:[&_a]:hover:text-foreground",
		"col-start-2 line-clamp-1 min-h-4 tracking-tight",
		className,
	]}
	{...restProps}
/>
