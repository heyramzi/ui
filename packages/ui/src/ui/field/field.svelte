<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Field as Raw } from "#src/shadcn/field/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<Raw bind:ref class={["data-[invalid=true]:text-destructive-ink", className]} {...restProps} />
