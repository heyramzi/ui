<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { DropdownMenuItem as RawDropdownMenuItem } from "#src/shadcn/dropdown-menu/index.js";
	import { menuRow } from "#src/ui/menu-classes.js";

	let {
		ref = $bindable(null),
		class: className,
		inset,
		variant = "default",
		...restProps
	}: ComponentProps<typeof RawDropdownMenuItem> = $props();
</script>

<RawDropdownMenuItem
	bind:ref
	class={[menuRow({ variant, inset: Boolean(inset) }), className]}
	{inset}
	{variant}
	{...restProps}
/>
