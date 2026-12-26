<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { InputGroupInput as RawInput } from "#src/shadcn/input-group/index.js";
	import { FIELD_BARE } from "#src/ui/field-states.js";

	let {
		ref = $bindable(null),
		value = $bindable(),
		class: className,
		...restProps
	}: ComponentProps<typeof RawInput> = $props();
</script>

<RawInput
	bind:ref
	bind:value
	class={["h-(--control-height) file:h-6", FIELD_BARE, className]}
	{...restProps}
/>
