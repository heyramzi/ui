<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { CommandLinkItem as RawCommandLinkItem } from "#src/shadcn/command/index.js";
	import { commandRowClass } from "#src/ui/command/command-row.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawCommandLinkItem> = $props();
</script>

<RawCommandLinkItem bind:ref class={[commandRowClass, className]} {...restProps} />
