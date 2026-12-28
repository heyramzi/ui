<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { AlertTitle as Raw } from "#src/shadcn/alert/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<!-- The whole title shows: apps put a server's error here, and one line cut its end off. -->
<Raw
	bind:ref
	class={[
		"drop:[&_a]:underline drop:[&_a]:underline-offset-3 drop:[&_a]:hover:text-foreground",
		"col-start-2 tracking-tight",
		"[&_a:not([data-slot=button])]:underline [&_a:not([data-slot=button])]:underline-offset-3 [&_a:not([data-slot=button])]:hover:text-foreground",
		className,
	]}
	{...restProps}
/>
