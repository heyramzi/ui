<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { ContextMenuCheckboxItem as RawContextMenuCheckboxItem } from "#src/shadcn/context-menu/index.js";
	import { menuRow } from "#src/ui/menu-classes.js";

	let {
		ref = $bindable(null),
		class: className,
		checked = $bindable(false),
		indeterminate = $bindable(false),
		inset,
		// A pick closes the menu. shadcn keeps it open.
		closeOnSelect = true,
		...restProps
	}: ComponentProps<typeof RawContextMenuCheckboxItem> = $props();
</script>

<RawContextMenuCheckboxItem
	bind:ref
	class={[menuRow({ check: true, inset: Boolean(inset) }), className]}
	bind:checked
	bind:indeterminate
	{inset}
	{closeOnSelect}
	{...restProps}
/>
