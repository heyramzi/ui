<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { DrawerTitle as RawTitle } from "#src/shadcn/drawer/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawTitle> = $props();
</script>

<!-- The same title as a dialog and a sheet. -->
<RawTitle
	bind:ref
	class={["text-base leading-6 font-semibold tracking-tight", className]}
	{...restProps}
/>
