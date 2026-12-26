<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { InputGroupTextarea as RawTextarea } from "#src/shadcn/input-group/index.js";
	import { FIELD_BARE } from "#src/ui/field-states.js";

	let {
		ref = $bindable(null),
		value = $bindable(),
		class: className,
		...restProps
	}: ComponentProps<typeof RawTextarea> = $props();
</script>

<RawTextarea bind:ref bind:value class={[FIELD_BARE, className]} {...restProps} />
