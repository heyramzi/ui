<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Input } from "#src/ui/input/index.js";
	import { cn } from "#src/lib/utils.js";

	let {
		ref = $bindable(null),
		value = $bindable(""),
		class: className,
		...restProps
	}: ComponentProps<typeof Input> = $props();
</script>

<!-- shadcn's is its Input with a slot, so ours is our Input with the same slot. -->
<Input
	bind:ref
	bind:value
	data-slot="sidebar-input"
	data-sidebar="input"
	class={cn("bg-background h-8 w-full shadow-none", className)}
	{...restProps}
/>
