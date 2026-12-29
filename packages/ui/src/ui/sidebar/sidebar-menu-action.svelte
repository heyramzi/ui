<script lang="ts" module>
	import { CONTRAST, CONTRAST_ON_ROW } from "#src/ui/sidebar/sidebar-contrast.js";

	/** The button is 24px. Until `lg`, where the kit's sidebar stops being a drawer, 36px answer. */
	const LOOK =
		"drop:focus-visible:ring-2 drop:md:after:hidden focus-visible:shadow-(--ring-focus) w-6 right-0.5 peer-data-[size=default]/menu-button:top-1 peer-data-[size=lg]/menu-button:top-2 peer-data-[size=sm]/menu-button:top-0.5 after:-inset-1.5 lg:after:hidden hover:bg-sidebar-foreground/4 transition-[background-color,color,transform] duration-[var(--duration-quick)] ease-[var(--ease-smooth-out)]";

	/** On touch the row is taller, so the action sits lower to stay on its middle, and 44px answer. */
	const TOUCH =
		"any-pointer-coarse:peer-data-[size=default]/menu-button:top-2.5 any-pointer-coarse:peer-data-[size=sm]/menu-button:top-2 any-pointer-coarse:after:-inset-2.5";

	/** A finger can't hover, so the action stays up there. */
	const ON_HOVER = "drop:md:opacity-0 lg:opacity-0 any-pointer-coarse:opacity-100";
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
	class={[LOOK, TOUCH, CONTRAST, CONTRAST_ON_ROW, showOnHover && ON_HOVER, className]}
	{showOnHover}
	{...restProps}
/>
