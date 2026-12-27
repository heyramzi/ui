<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { RadioGroup as RawRadioGroup } from "#src/shadcn/radio-group/index.js";

	let {
		ref = $bindable(null),
		value = $bindable(""),
		class: className,
		...restProps
	}: ComponentProps<typeof RawRadioGroup> = $props();
</script>

<RawRadioGroup bind:ref bind:value class={["drop:w-full", className]} {...restProps} />
