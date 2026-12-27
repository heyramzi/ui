<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { SheetTitle as RawTitle } from "#src/shadcn/sheet/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawTitle> = $props();
</script>

<RawTitle
	bind:ref
	class={["text-base leading-6 font-semibold tracking-tight", className]}
	{...restProps}
/>
