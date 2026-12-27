<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { FieldContent as Raw } from "#src/shadcn/field/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<Raw bind:ref class={["gap-1.5", className]} {...restProps} />
