<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { ContextMenuContent as RawContextMenuContent } from "#src/shadcn/context-menu/index.js";
	import { menuPanelClass } from "#src/ui/menu-classes.js";

	// Named, or the packed types can't spell out the raw part's props.
	interface Props extends ComponentProps<typeof RawContextMenuContent> {}

	let {
		ref = $bindable(null),
		class: className,
		// Keeps 8px between the menu and the viewport edge, matching the `100vw-1rem` width cap.
		collisionPadding = 8,
		...restProps
	}: Props = $props();
</script>

<RawContextMenuContent
	bind:ref
	class={[menuPanelClass, "max-w-[calc(100vw-1rem)]", className]}
	{collisionPadding}
	{...restProps}
/>
