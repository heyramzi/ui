<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { TabsContent as Raw } from "#src/shadcn/tabs/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<Raw bind:ref class={["drop:text-sm", className]} {...restProps} />
