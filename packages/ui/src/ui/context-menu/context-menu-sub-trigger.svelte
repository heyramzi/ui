<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { ContextMenuSubTrigger as RawContextMenuSubTrigger } from "#src/shadcn/context-menu/index.js";
	import { menuSubTrigger } from "#src/ui/menu-classes.js";

	let {
		ref = $bindable(null),
		class: className,
		inset,
		...restProps
	}: ComponentProps<typeof RawContextMenuSubTrigger> = $props();
</script>

<RawContextMenuSubTrigger
	bind:ref
	class={[menuSubTrigger(inset), className]}
	{inset}
	{...restProps}
/>
