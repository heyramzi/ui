<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { ButtonGroupSeparator as RawSeparator } from "#src/shadcn/button-group/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawSeparator> = $props();
</script>

<RawSeparator bind:ref class={["bg-border", className]} {...restProps} />
