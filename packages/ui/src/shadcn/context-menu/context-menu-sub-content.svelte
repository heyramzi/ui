<script lang="ts">
	import { ContextMenu as ContextMenuPrimitive } from "bits-ui";
	import { cn, type WithoutChildrenOrChild } from "#src/lib/utils.js";
	import { menuPanelClass } from "#src/shadcn/dropdown-menu/menu-item.js";
	import ContextMenuPortal from "#src/shadcn/context-menu/context-menu-portal.svelte";
	import type { ComponentProps } from "svelte";

	let {
		ref = $bindable(null),
		portalProps,
		class: className,
		...restProps
	}: ContextMenuPrimitive.SubContentProps & {
		portalProps?: WithoutChildrenOrChild<ComponentProps<typeof ContextMenuPortal>>;
	} = $props();
</script>

<!-- Portalled: the parent Content scrolls its overflow, so a submenu drawn
     inside it is clipped away, open and invisible. -->
<ContextMenuPortal {...portalProps}>
	<ContextMenuPrimitive.SubContent
		bind:ref
		data-slot="context-menu-sub-content"
		class={cn(menuPanelClass, "min-w-32", className)}
		{...restProps}
	/>
</ContextMenuPortal>
