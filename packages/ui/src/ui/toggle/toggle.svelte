<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Toggle as RawToggle } from "#src/shadcn/toggle/index.js";
	import { toggleChanges } from "#src/ui/toggle/toggle-variants.js";

	let {
		ref = $bindable(null),
		pressed = $bindable(false),
		class: className,
		variant = "default",
		size = "default",
		...restProps
	}: ComponentProps<typeof RawToggle> = $props();
</script>

<RawToggle
	bind:ref
	bind:pressed
	{variant}
	{size}
	class={[toggleChanges({ variant, size }), className]}
	{...restProps}
/>
