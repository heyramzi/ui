<script lang="ts">
	import { Command as CommandPrimitive } from "bits-ui";
	import { cn } from "#src/lib/utils.js";
	import { commandRowClass } from "#src/shadcn/command/command-row.js";
	import { Check } from "phosphor-svelte";

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: CommandPrimitive.ItemProps = $props();
</script>

<CommandPrimitive.Item
	bind:ref
	data-slot="command-item"
	class={cn(commandRowClass, className)}
	{...restProps}
>
	{@render children?.()}
	<!-- WHY hidden rather than transparent: rendered at zero opacity it still took 16px and the row's `ml-auto` on every list that never sets `data-checked`, -->
	<!-- which is what pulled the palette's right-hand column out of alignment. -->
	<Check aria-hidden="true"
		size={16}
		class="cn-command-item-indicator group-data-[checked=true]/command-item:block ml-auto hidden"
	/>
</CommandPrimitive.Item>
