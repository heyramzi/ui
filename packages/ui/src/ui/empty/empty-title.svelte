<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { EmptyTitle as Raw } from "#src/shadcn/empty/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<Raw bind:ref class={["text-sm [overflow-wrap:anywhere]", className]} {...restProps} />
