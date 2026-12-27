<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { ContextMenuSeparator as RawContextMenuSeparator } from "#src/shadcn/context-menu/index.js";
	import { menuSeparatorClass } from "#src/ui/menu-classes.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawContextMenuSeparator> = $props();
</script>

<RawContextMenuSeparator bind:ref class={[menuSeparatorClass, className]} {...restProps} />
