<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { InputGroupAddon as RawAddon } from "#src/shadcn/input-group/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawAddon> = $props();
</script>

<!-- A unit is lighter than what's typed. It fades with its field, as an icon does. A button keeps
     its own state, since it may be the way out. -->
<RawAddon
	bind:ref
	class={[
		"drop:[&>kbd]:rounded-[calc(var(--radius)_-_5px)] text-base font-normal md:text-sm",
		"not-has-[button]:group-has-[[data-slot=input-group-control]:disabled]/input-group:opacity-50",
		className,
	]}
	{...restProps}
/>
