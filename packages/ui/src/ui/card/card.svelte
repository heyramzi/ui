<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Card as Raw } from "#src/shadcn/card/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<!-- `shadow-card` draws its own hairline, so shadcn's ring on top made a 2px edge. -->
<Raw
	bind:ref
	class={[
		"drop:shadow-xs drop:ring-1 drop:ring-foreground/10 shadow-card *:data-[slot=card-header]:wrap-anywhere",
		className,
	]}
	{...restProps}
/>
