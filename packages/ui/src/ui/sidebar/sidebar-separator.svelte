<script lang="ts">
	import { Separator } from "#src/ui/separator/index.js";
	import { cn } from "#src/lib/utils.js";
	import type { ComponentProps } from "svelte";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Separator> = $props();
</script>

<!-- shadcn's is its Separator with a slot, so ours is our Separator with the same slot. -->
<Separator
	bind:ref
	data-slot="sidebar-separator"
	data-sidebar="separator"
	class={cn("bg-sidebar-border mx-2 w-auto", className)}
	{...restProps}
/>
