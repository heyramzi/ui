<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { ContextMenuLabel as RawContextMenuLabel } from "#src/shadcn/context-menu/index.js";
	import { menuLabelClass } from "#src/ui/menu-classes.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawContextMenuLabel> = $props();
</script>

<RawContextMenuLabel bind:ref class={[menuLabelClass, className]} {...restProps} />
