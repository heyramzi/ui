<script lang="ts">
	import { DropdownMenu as DropdownMenuPrimitive } from "bits-ui";
	import { Check } from "phosphor-svelte";
	import { cn, type WithoutChild } from "#src/lib/utils.js";
	import { menuItemClass, menuMarkClass } from "#src/shadcn/dropdown-menu/menu-item.js";

	let {
		ref = $bindable(null),
		class: className,
		children: childrenProp,
		...restProps
	}: WithoutChild<DropdownMenuPrimitive.RadioItemProps> = $props();
</script>

<DropdownMenuPrimitive.RadioItem
	bind:ref
	data-slot="dropdown-menu-radio-item"
	class={cn(menuItemClass({ check: true }), className)}
	{...restProps}
>
	{#snippet children({ checked })}
		<span
			class={menuMarkClass}
			data-slot="dropdown-menu-radio-item-indicator"
		>
			{#if checked}
				<Check aria-hidden="true" size={16} />
			{/if}
		</span>
		{@render childrenProp?.({ checked })}
	{/snippet}
</DropdownMenuPrimitive.RadioItem>
