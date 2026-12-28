<script lang="ts">
	import "#src/ui/table/table.css";
	import type { ComponentProps } from "svelte";
	import { TableCell as Raw } from "#src/shadcn/table/index.js";

	let {
		ref = $bindable(null),
		class: className,
		wrap = false,
		...restProps
	}: ComponentProps<typeof Raw> & {
		/** Lets a long user string wrap, so a trailing action cell keeps its place. Off by default: amounts and dates stay on one line. */
		wrap?: boolean;
	} = $props();
</script>

<Raw
	bind:ref
	class={[
		"tabular-nums any-pointer-coarse:h-11",
		wrap && "whitespace-normal [overflow-wrap:anywhere]",
		className,
	]}
	{...restProps}
/>
