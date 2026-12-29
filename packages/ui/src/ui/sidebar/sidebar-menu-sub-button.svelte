<script lang="ts" module>
	import { CONTRAST_ROW } from "#src/ui/sidebar/sidebar-contrast.js";

	const LOOK =
		"drop:focus-visible:ring-2 focus-visible:shadow-(--ring-focus) hover:bg-sidebar-foreground/4 data-active:hover:bg-sidebar-accent active:bg-sidebar-foreground/8 transition-[background-color,color] duration-[var(--duration-quick)] ease-[var(--ease-smooth-out)] any-pointer-coarse:h-11";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { SidebarMenuSubButton as RawSidebarMenuSubButton } from "#src/shadcn/sidebar/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawSidebarMenuSubButton> = $props();
</script>

<RawSidebarMenuSubButton
	bind:ref
	class={[LOOK, CONTRAST_ROW, className]}
	{...restProps.isActive ? { "aria-current": "page" } : {}}
	{...restProps}
/>
