<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { PaginationItem as Raw } from "#src/shadcn/pagination/index.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<!-- A pager wider than its place narrows its items: 9 of them at 44px pushed both arrows off a phone. -->
<Raw bind:ref class={["min-w-0", className]} {...restProps}>
	{@render children?.()}
</Raw>
