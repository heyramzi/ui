<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { FieldDescription as Raw } from "#src/shadcn/field/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<Raw bind:ref class={["drop:text-left text-pretty", className]} {...restProps} />
