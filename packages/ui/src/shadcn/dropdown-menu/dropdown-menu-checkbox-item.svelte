<script lang="ts">
	import { DropdownMenu as DropdownMenuPrimitive } from "bits-ui";
	import { Check, Minus } from "phosphor-svelte";
	import { cn, type WithoutChildrenOrChild } from "#src/lib/utils.js";
	import { menuItemClass, menuMarkClass } from "#src/shadcn/dropdown-menu/menu-item.js";
	import type { Snippet } from "svelte";

	let {
		ref = $bindable(null),
		checked = $bindable(false),
		indeterminate = $bindable(false),
		class: className,
		children: childrenProp,
		...restProps
	}: WithoutChildrenOrChild<DropdownMenuPrimitive.CheckboxItemProps> & {
		children?: Snippet;
	} = $props();
</script>

<DropdownMenuPrimitive.CheckboxItem
	bind:ref
	bind:checked
	bind:indeterminate
	data-slot="dropdown-menu-checkbox-item"
	class={cn(menuItemClass({ check: true }), className)}
	{...restProps}
>
	{#snippet children({ checked, indeterminate })}
		<span
			class={menuMarkClass}
			data-slot="dropdown-menu-checkbox-item-indicator"
		>
			{#if indeterminate}
				<Minus aria-hidden="true" size={16} />
			{:else if checked}
				<Check aria-hidden="true" size={16} />
			{/if}
		</span>
		{@render childrenProp?.()}
	{/snippet}
</DropdownMenuPrimitive.CheckboxItem>
