<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { TableHead as Raw } from "#src/shadcn/table/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<Raw
	bind:ref
	class={["h-8 text-xs text-muted-foreground any-pointer-coarse:has-[button]:h-11", className]}
	{...restProps}
/>
