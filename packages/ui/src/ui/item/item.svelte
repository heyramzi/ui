<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Item as Raw } from "#src/shadcn/item/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<Raw
	bind:ref
	class={["drop:duration-100 duration-quick ease-smooth-out", className]}
	{...restProps}
/>
