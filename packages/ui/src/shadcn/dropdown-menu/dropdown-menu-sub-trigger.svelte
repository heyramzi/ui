<script lang="ts">
	import { DropdownMenu as DropdownMenuPrimitive } from "bits-ui";
	import { CaretRight } from "phosphor-svelte";
	import { cn } from "#src/lib/utils.js";
	import { menuItemClass } from "#src/shadcn/dropdown-menu/menu-item.js";

	let {
		ref = $bindable(null),
		class: className,
		inset,
		children,
		...restProps
	}: DropdownMenuPrimitive.SubTriggerProps & {
		inset?: boolean;
	} = $props();
</script>

<DropdownMenuPrimitive.SubTrigger
	bind:ref
	data-slot="dropdown-menu-sub-trigger"
	data-inset={inset}
	class={cn(menuItemClass({ opens: true, inset: !!inset }), className)}
	{...restProps}
>
	{@render children?.()}
	<CaretRight aria-hidden="true" size={16} class="ml-auto" />
</DropdownMenuPrimitive.SubTrigger>
