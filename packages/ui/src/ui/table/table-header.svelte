<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { TableHeader as Raw } from "#src/shadcn/table/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<Raw bind:ref class={["[&_tr]:border-0", className]} {...restProps} />
