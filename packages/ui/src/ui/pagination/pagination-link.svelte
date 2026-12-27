<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { PaginationLink as Raw } from "#src/shadcn/pagination/index.js";
	import { buttonChanges, type ButtonSize } from "#src/ui/button/button-variants.js";

	let {
		ref = $bindable(null),
		class: className,
		size = "default",
		isActive,
		...restProps
	}: Omit<ComponentProps<typeof Raw>, "size"> & { size?: ButtonSize } = $props();
</script>

<!-- The sliding mark draws the current page's surface, so the link gives up its own. -->
<Raw
	bind:ref
	{size}
	{isActive}
	class={[
		buttonChanges({ size, icon: true, variant: isActive ? "outline" : "ghost" }),
		isActive &&
			"group-data-[pill=on]/pagination:border-transparent! group-data-[pill=on]/pagination:bg-transparent! not-focus-visible:group-data-[pill=on]/pagination:shadow-none!",
		className,
	]}
	{...restProps}
/>
