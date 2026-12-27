<script lang="ts" module>
	/** The wider hit area stays until `lg`, where the kit's sidebar stops being a drawer. */
	const LOOK =
		"drop:focus-visible:ring-2 drop:md:after:hidden focus-visible:shadow-(--ring-focus) lg:after:hidden hover:bg-sidebar-foreground/4 transition-[background-color,color,transform] duration-[var(--duration-quick)] ease-[var(--ease-smooth-out)]";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { SidebarMenuAction as RawSidebarMenuAction } from "#src/shadcn/sidebar/index.js";

	let {
		ref = $bindable(null),
		class: className,
		showOnHover = false,
		...restProps
	}: ComponentProps<typeof RawSidebarMenuAction> = $props();
</script>

<RawSidebarMenuAction
	bind:ref
	class={[LOOK, showOnHover && "drop:md:opacity-0 lg:opacity-0", className]}
	{showOnHover}
	{...restProps}
/>
