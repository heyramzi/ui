<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { ButtonGroupText as RawText } from "#src/shadcn/button-group/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawText> = $props();
</script>

<RawText bind:ref class={["rounded-lg", className]} {...restProps} />
