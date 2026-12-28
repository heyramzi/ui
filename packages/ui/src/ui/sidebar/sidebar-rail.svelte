<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { SidebarRail as RawSidebarRail } from "#src/shadcn/sidebar/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawSidebarRail> = $props();
</script>

<RawSidebarRail
	bind:ref
	class={[
		"visible transition-[background-color,transform,inset] duration-[var(--duration-fast)] ease-[var(--ease-smooth-out)]",
		className,
	]}
	{...restProps}
/>
