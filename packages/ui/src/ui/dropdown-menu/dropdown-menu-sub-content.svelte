<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { DropdownMenuSubContent as RawDropdownMenuSubContent } from "#src/shadcn/dropdown-menu/index.js";
	import { menuPanelClass } from "#src/ui/menu-classes.js";

	let {
		ref = $bindable(null),
		class: className,
		collisionPadding = 8,
		alignOffset = 0,
		...restProps
	}: ComponentProps<typeof RawDropdownMenuSubContent> = $props();
</script>

<RawDropdownMenuSubContent
	bind:ref
	class={[menuPanelClass, className]}
	{collisionPadding}
	{alignOffset}
	{...restProps}
/>
