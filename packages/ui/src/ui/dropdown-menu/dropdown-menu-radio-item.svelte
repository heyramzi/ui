<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { DropdownMenuRadioItem as RawDropdownMenuRadioItem } from "#src/shadcn/dropdown-menu/index.js";
	import { menuRow } from "#src/ui/menu-classes.js";

	let {
		ref = $bindable(null),
		class: className,
		// A pick closes the menu. shadcn keeps it open.
		closeOnSelect = true,
		...restProps
	}: ComponentProps<typeof RawDropdownMenuRadioItem> = $props();
</script>

<RawDropdownMenuRadioItem
	bind:ref
	class={[menuRow({ check: true }), className]}
	{closeOnSelect}
	{...restProps}
/>
