<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { CardContent as Raw } from "#src/shadcn/card/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<!-- A plain box: the caller lays out what's inside. -->
<Raw bind:ref class={["drop:flex drop:flex-col drop:gap-3", className]} {...restProps} />
