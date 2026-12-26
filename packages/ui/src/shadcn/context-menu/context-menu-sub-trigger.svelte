<script lang="ts">
	import { ContextMenu as ContextMenuPrimitive } from "bits-ui";
	import { cn, type WithoutChild } from "#src/lib/utils.js";
	import { menuItemClass } from "#src/shadcn/dropdown-menu/menu-item.js";
	import { CaretRight as CaretRightIcon } from "phosphor-svelte";

	let {
		ref = $bindable(null),
		class: className,
		inset,
		children,
		...restProps
	}: WithoutChild<ContextMenuPrimitive.SubTriggerProps> & {
		inset?: boolean;
	} = $props();
</script>

<ContextMenuPrimitive.SubTrigger
	bind:ref
	data-slot="context-menu-sub-trigger"
	data-inset={inset}
	class={cn(menuItemClass({ opens: true, inset: !!inset }), className)}
	{...restProps}
>
	{@render children?.()}
	<CaretRightIcon aria-hidden="true" class="ml-auto size-3.5" />
</ContextMenuPrimitive.SubTrigger>
