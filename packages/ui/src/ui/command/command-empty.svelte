<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { CommandEmpty as RawEmpty } from "#src/shadcn/command/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawEmpty> = $props();
</script>

<!-- The rows' own size, and quieter than one: there's nothing here to pick. An option for a screen
     reader, since a list box may hold nothing else. The arrow keys skip it. -->
<RawEmpty
	bind:ref
	role="option"
	aria-disabled="true"
	aria-selected="false"
	class={["text-(length:--text-control) text-muted-foreground", className]}
	{...restProps}
/>
