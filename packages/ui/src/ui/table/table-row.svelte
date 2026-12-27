<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { TableRow as Raw } from "#src/shadcn/table/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<Raw
	bind:ref
	class={[
		"drop:border-b drop:has-aria-expanded:bg-muted/50",
		"transition-[background-color] duration-[var(--duration-quick)] ease-[var(--ease-smooth-out)] hover:bg-muted/20",
		className,
	]}
	{...restProps}
/>
