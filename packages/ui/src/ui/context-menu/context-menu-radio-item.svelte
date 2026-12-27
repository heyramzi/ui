<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { ContextMenuRadioItem as RawContextMenuRadioItem } from "#src/shadcn/context-menu/index.js";
	import { menuRow } from "#src/ui/menu-classes.js";

	let {
		ref = $bindable(null),
		class: className,
		inset,
		// A pick closes the menu. shadcn keeps it open.
		closeOnSelect = true,
		...restProps
	}: ComponentProps<typeof RawContextMenuRadioItem> = $props();
</script>

<RawContextMenuRadioItem
	bind:ref
	class={[menuRow({ check: true, inset: Boolean(inset) }), className]}
	{inset}
	{closeOnSelect}
	{...restProps}
/>
