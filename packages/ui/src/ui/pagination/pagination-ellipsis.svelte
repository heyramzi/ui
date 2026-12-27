<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { PaginationEllipsis as Raw } from "#src/shadcn/pagination/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<Raw bind:ref class={["size-8 any-pointer-coarse:size-11", className]} {...restProps} />
