<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Command as CommandPrimitive } from "bits-ui";
	import { CommandList as RawList } from "#src/shadcn/command/index.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: ComponentProps<typeof RawList> = $props();
</script>

<RawList
	bind:ref
	class={["drop:no-scrollbar scrollbar-thin max-h-[420px] px-1.5 py-1", className]}
	{...restProps}
>
	<!-- Bits points the input's required aria-controls at the viewport, so without one the combobox has none. -->
	<CommandPrimitive.Viewport>
		{@render children?.()}
	</CommandPrimitive.Viewport>
</RawList>
