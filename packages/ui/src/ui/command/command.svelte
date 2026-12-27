<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Command as RawCommand } from "#src/shadcn/command/index.js";

	let {
		api = $bindable(null),
		ref = $bindable(null),
		value = $bindable(""),
		class: className,
		// WHY: bits-ui scrolls the first item into view on mount, which moves the whole page when the
		// menu is inline (TSK-5090). Only a menu opened on a chosen value has something to reveal.
		disableInitialScroll = !value,
		...restProps
	}: ComponentProps<typeof RawCommand> = $props();
</script>

<RawCommand
	bind:api
	bind:value
	bind:ref
	{disableInitialScroll}
	class={["p-0", className]}
	{...restProps}
/>
