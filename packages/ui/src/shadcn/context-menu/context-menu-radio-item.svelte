<script lang="ts">
	import { ContextMenu as ContextMenuPrimitive } from "bits-ui";
	import { cn, type WithoutChild } from "#src/lib/utils.js";
	import { menuItemClass, menuMarkClass } from "#src/shadcn/dropdown-menu/menu-item.js";
	import { Check as CheckIcon } from "phosphor-svelte";

	let {
		ref = $bindable(null),
		class: className,
		inset,
		children: childrenProp,
		...restProps
	}: WithoutChild<ContextMenuPrimitive.RadioItemProps> & {
		inset?: boolean;
	} = $props();
</script>

<ContextMenuPrimitive.RadioItem
	bind:ref
	data-slot="context-menu-radio-item"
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
		{@render childrenProp?.({ checked })}
	{/snippet}
</ContextMenuPrimitive.RadioItem>
