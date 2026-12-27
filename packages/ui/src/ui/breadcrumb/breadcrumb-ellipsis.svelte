<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { BreadcrumbEllipsis as Raw } from "#src/shadcn/breadcrumb/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<Raw bind:ref class={["size-9", className]} {...restProps} />
