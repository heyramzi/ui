<script lang="ts">
	import { Command as CommandPrimitive } from "bits-ui";
	import { cn } from "#src/lib/utils.js";
	import { commandRowClass } from "#src/shadcn/command/command-row.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: CommandPrimitive.LinkItemProps = $props();
</script>

<CommandPrimitive.LinkItem
	bind:ref
	data-slot="command-item"
	class={cn(commandRowClass, className)}
	{...restProps}
/>
