<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { DialogTitle as RawTitle } from "#src/shadcn/dialog/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawTitle> = $props();
</script>

<!-- 16px on a 24px line: the close button centres on that line. -->
<RawTitle
	bind:ref
	class={["text-base leading-6 font-semibold tracking-tight", className]}
	{...restProps}
/>
