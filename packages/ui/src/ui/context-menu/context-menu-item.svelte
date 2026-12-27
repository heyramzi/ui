<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { ContextMenuItem as RawContextMenuItem } from "#src/shadcn/context-menu/index.js";
	import { menuRow } from "#src/ui/menu-classes.js";

	let {
		ref = $bindable(null),
		class: className,
		inset,
		variant = "default",
		...restProps
	}: ComponentProps<typeof RawContextMenuItem> = $props();
</script>

<RawContextMenuItem
	bind:ref
	class={[menuRow({ variant, inset: Boolean(inset) }), className]}
	{inset}
	{variant}
	{...restProps}
/>
