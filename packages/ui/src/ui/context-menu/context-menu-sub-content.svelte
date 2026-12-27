<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { ContextMenuSubContent as RawContextMenuSubContent } from "#src/shadcn/context-menu/index.js";
	import { menuPanelClass } from "#src/ui/menu-classes.js";

	let {
		ref = $bindable(null),
		class: className,
		alignOffset = 0,
		...restProps
	}: ComponentProps<typeof RawContextMenuSubContent> = $props();
</script>

<RawContextMenuSubContent
	bind:ref
	class={[menuPanelClass, className]}
	{alignOffset}
	{...restProps}
/>
