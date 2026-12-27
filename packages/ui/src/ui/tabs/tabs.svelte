<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Tabs as Raw } from "#src/shadcn/tabs/index.js";

	let {
		ref = $bindable(null),
		value = $bindable(""),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<!-- The list sits above its panels in both orientations. -->
<Raw
	bind:ref
	bind:value
	class={["drop:data-horizontal:flex-col flex-col", className]}
	{...restProps}
/>
