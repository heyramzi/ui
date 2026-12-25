<script lang="ts">
	import { cn, type WithoutChildrenOrChild } from "#src/lib/utils.js";
	import { menuPanelClass } from "#src/shadcn/dropdown-menu/menu-item.js";
	import DropdownMenuPortal from "#src/shadcn/dropdown-menu/dropdown-menu-portal.svelte";
	import { DropdownMenu as DropdownMenuPrimitive } from "bits-ui";
	import type { ComponentProps } from "svelte";

	let {
		ref = $bindable(null),
		sideOffset = 4,
		align = "start",
		// Keeps 8px between the menu and the viewport edge, matching the `100vw-1rem` width cap.
		collisionPadding = 8,
		portalProps,
		class: className,
		...restProps
	}: DropdownMenuPrimitive.ContentProps & {
		portalProps?: WithoutChildrenOrChild<ComponentProps<typeof DropdownMenuPortal>>;
	} = $props();
</script>

<DropdownMenuPortal {...portalProps}>
	<DropdownMenuPrimitive.Content
		bind:ref
		data-slot="dropdown-menu-content"
		{sideOffset}
		{align}
		{collisionPadding}
		class={cn(menuPanelClass, "w-(--bits-dropdown-menu-anchor-width) min-w-32 max-w-[calc(100vw-1rem)]", className)}
		{...restProps}
	/>
</DropdownMenuPortal>
