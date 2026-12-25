<script lang="ts">
	import { DropdownMenu as DropdownMenuPrimitive } from "bits-ui";
	import { cn, type WithoutChildrenOrChild } from "#src/lib/utils.js";
	import { menuPanelClass } from "#src/shadcn/dropdown-menu/menu-item.js";
	import DropdownMenuPortal from "#src/shadcn/dropdown-menu/dropdown-menu-portal.svelte";
	import type { ComponentProps } from "svelte";

	let {
		ref = $bindable(null),
		collisionPadding = 8,
		portalProps,
		class: className,
		...restProps
	}: DropdownMenuPrimitive.SubContentProps & {
		portalProps?: WithoutChildrenOrChild<ComponentProps<typeof DropdownMenuPortal>>;
	} = $props();
</script>

<!-- Portalled: the parent Content scrolls its overflow, so a submenu drawn
     inside it is clipped away, open and invisible. -->
<DropdownMenuPortal {...portalProps}>
	<DropdownMenuPrimitive.SubContent
		bind:ref
		data-slot="dropdown-menu-sub-content"
		{collisionPadding}
		class={cn(menuPanelClass, "w-auto min-w-24", className)}
		{...restProps}
	/>
</DropdownMenuPortal>
