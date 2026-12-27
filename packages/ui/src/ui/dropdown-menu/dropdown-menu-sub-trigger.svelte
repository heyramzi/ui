<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { DropdownMenuSubTrigger as RawDropdownMenuSubTrigger } from "#src/shadcn/dropdown-menu/index.js";
	import { menuSubTrigger } from "#src/ui/menu-classes.js";

	let {
		ref = $bindable(null),
		class: className,
		inset,
		...restProps
	}: ComponentProps<typeof RawDropdownMenuSubTrigger> = $props();
</script>

<RawDropdownMenuSubTrigger
	bind:ref
	class={[menuSubTrigger(inset), className]}
	{inset}
	{...restProps}
/>
