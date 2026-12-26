<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Textarea as RawTextarea } from "#src/shadcn/textarea/index.js";
	import { FIELD } from "#src/ui/field-states.js";

	let {
		ref = $bindable(null),
		value = $bindable(),
		class: className,
		...restProps
	}: ComponentProps<typeof RawTextarea> = $props();
</script>

<RawTextarea
	bind:ref
	bind:value
	class={[FIELD, "disabled:resize-none", className]}
	{...restProps}
/>
