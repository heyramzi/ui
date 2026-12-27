<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Empty as Raw } from "#src/shadcn/empty/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<Raw bind:ref class={["rounded-xl p-6", className]} {...restProps} />
