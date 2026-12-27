<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { FieldSeparator as Raw } from "#src/shadcn/field/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<!-- The word on the line covers it with a panel's colour, since a form sits on a card. -->
<Raw
	bind:ref
	class={["[&>[data-slot=field-separator-content]]:bg-card", className]}
	{...restProps}
/>
