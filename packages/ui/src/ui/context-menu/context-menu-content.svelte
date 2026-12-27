<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { ContextMenuContent as RawContextMenuContent } from "#src/shadcn/context-menu/index.js";
	import { menuPanelClass } from "#src/ui/menu-classes.js";

	let {
		ref = $bindable(null),
		class: className,
		// Keeps 8px between the menu and the viewport edge, matching the `100vw-1rem` width cap.
		collisionPadding = 8,
		...restProps
	}: ComponentProps<typeof RawContextMenuContent> = $props();
</script>

<RawContextMenuContent
	bind:ref
	class={[menuPanelClass, "max-w-[calc(100vw-1rem)]", className]}
	{collisionPadding}
	{...restProps}
/>
