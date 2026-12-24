<script lang="ts">
	import { cn } from "#src/lib/utils.js";
	import { Command as CommandPrimitive } from "bits-ui";

	export type CommandRootApi = CommandPrimitive.Root;

	let {
		api = $bindable(null),
		ref = $bindable(null),
		value = $bindable(""),
		class: className,
		// WHY: bits-ui scrolls the first item into view on mount, which moves the whole page when the
		// menu is inline (TSK-5090). Only a menu opened on a chosen value has something to reveal.
		disableInitialScroll = !value,
		...restProps
	}: CommandPrimitive.RootProps & {
		api?: CommandRootApi | null;
	} = $props();
</script>

<CommandPrimitive.Root
	bind:this={api}
	bind:value
	bind:ref
	{disableInitialScroll}
	data-slot="command"
	class={cn(
		"bg-popover text-popover-foreground rounded-xl! flex size-full flex-col overflow-hidden",
		className,
	)}
	{...restProps}
/>
