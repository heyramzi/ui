<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { DropdownMenuCheckboxItem as RawDropdownMenuCheckboxItem } from "#src/shadcn/dropdown-menu/index.js";
	import { menuRow } from "#src/ui/menu-classes.js";

	let {
		ref = $bindable(null),
		class: className,
		checked = $bindable(false),
		indeterminate = $bindable(false),
		// A pick closes the menu. shadcn keeps it open.
		closeOnSelect = true,
		...restProps
	}: ComponentProps<typeof RawDropdownMenuCheckboxItem> = $props();
</script>

<RawDropdownMenuCheckboxItem
	bind:ref
	class={[menuRow({ check: true }), className]}
	bind:checked
	bind:indeterminate
	{closeOnSelect}
	{...restProps}
/>
