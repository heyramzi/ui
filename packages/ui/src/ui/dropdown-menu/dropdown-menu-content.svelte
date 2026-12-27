<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { DropdownMenuContent as RawDropdownMenuContent } from "#src/shadcn/dropdown-menu/index.js";
	import { menuPanelClass } from "#src/ui/menu-classes.js";

	let {
		ref = $bindable(null),
		class: className,
		// Keeps 8px between the menu and the viewport edge, matching the `100vw-1rem` width cap.
		collisionPadding = 8,
		...restProps
	}: ComponentProps<typeof RawDropdownMenuContent> = $props();
</script>

<RawDropdownMenuContent
	bind:ref
	class={[menuPanelClass, "max-w-[calc(100vw-1rem)]", className]}
	{collisionPadding}
	{...restProps}
/>
