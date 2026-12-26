<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { InputGroup as RawInputGroup } from "#src/shadcn/input-group/index.js";
	import { FIELD_BOX } from "#src/ui/field-states.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawInputGroup> = $props();
</script>

<RawInputGroup bind:ref class={["h-(--control-height)", FIELD_BOX, className]} {...restProps} />
