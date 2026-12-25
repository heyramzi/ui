<script lang="ts">
	import { ContextMenu as ContextMenuPrimitive } from "bits-ui";
	import { cn } from "#src/lib/utils.js";
	import { menuPanelClass } from "#src/shadcn/dropdown-menu/menu-item.js";
	import ContextMenuPortal from "#src/shadcn/context-menu/context-menu-portal.svelte";
	import type { ComponentProps } from "svelte";
	import type { WithoutChildrenOrChild } from "#src/lib/utils.js";

	let {
		ref = $bindable(null),
		portalProps,
		collisionPadding = 8,
		class: className,
		...restProps
	}: ContextMenuPrimitive.ContentProps & {
		portalProps?: WithoutChildrenOrChild<ComponentProps<typeof ContextMenuPortal>>;
	} = $props();
</script>

<ContextMenuPortal {...portalProps}>
	<ContextMenuPrimitive.Content
		bind:ref
		data-slot="context-menu-content"
		{collisionPadding}
		class={cn(menuPanelClass, "min-w-36 max-w-[calc(100vw-1rem)]", className)}
		{...restProps}
	/>
</ContextMenuPortal>
