<script lang="ts" module>
	/** As wide as its longest row. shadcn's is as wide as its trigger, so the rows of a menu on a
	 * 32px icon button broke onto 2 lines. */
	const WIDTH = "drop:w-(--bits-dropdown-menu-anchor-width) w-max max-w-[calc(100vw-1rem)]";
</script>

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
	class={[menuPanelClass, WIDTH, className]}
	{collisionPadding}
	{...restProps}
/>
