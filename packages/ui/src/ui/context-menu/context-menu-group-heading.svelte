<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { ContextMenuGroupHeading as RawContextMenuGroupHeading } from "#src/shadcn/context-menu/index.js";
	import { menuHeadingClass } from "#src/ui/menu-classes.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawContextMenuGroupHeading> = $props();
</script>

<RawContextMenuGroupHeading bind:ref class={[menuHeadingClass, className]} {...restProps} />
