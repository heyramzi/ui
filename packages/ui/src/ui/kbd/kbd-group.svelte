<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { KbdGroup as RawKbdGroup } from "#src/shadcn/kbd/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawKbdGroup> = $props();
</script>

<RawKbdGroup bind:ref class={["font-sans", className]} {...restProps} />
