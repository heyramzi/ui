<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { InputGroupText as RawText } from "#src/shadcn/input-group/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawText> = $props();
</script>

<!-- The field's own size: 16px on a phone, so iOS doesn't zoom in, 14px from there up. -->
<RawText bind:ref class={["text-base md:text-sm", className]} {...restProps} />
