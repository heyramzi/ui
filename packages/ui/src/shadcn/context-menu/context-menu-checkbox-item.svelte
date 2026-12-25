<script lang="ts">
	import { ContextMenu as ContextMenuPrimitive } from "bits-ui";
	import { cn, type WithoutChildrenOrChild } from "#src/lib/utils.js";
	import { menuItemClass, menuMarkClass } from "#src/shadcn/dropdown-menu/menu-item.js";
	import type { Snippet } from "svelte";
	import { Check as CheckIcon } from "phosphor-svelte";

	let {
		ref = $bindable(null),
		checked = $bindable(false),
		indeterminate = $bindable(false),
		class: className,
		inset,
		children: childrenProp,
		...restProps
	}: WithoutChildrenOrChild<ContextMenuPrimitive.CheckboxItemProps> & {
		inset?: boolean;
		children?: Snippet;
	} = $props();
</script>

<ContextMenuPrimitive.CheckboxItem
	bind:ref
	bind:checked
	bind:indeterminate
	data-slot="context-menu-checkbox-item"
	data-inset={inset}
	class={cn(menuItemClass({ check: true, inset: !!inset }), className)}
	{...restProps}
>
	{#snippet children({ checked })}
		<span class={menuMarkClass}>
			{#if checked}
				<CheckIcon aria-hidden="true" />
			{/if}
		</span>
		{@render childrenProp?.()}
	{/snippet}
</ContextMenuPrimitive.CheckboxItem>
