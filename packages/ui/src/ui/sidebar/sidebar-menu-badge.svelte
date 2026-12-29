<script lang="ts" module>
	import { CONTRAST_ON_ROW } from "#src/ui/sidebar/sidebar-contrast.js";

	/** On touch the row is taller (sidebar-menu-button), so its badge sits lower to stay on the middle. */
	const TOUCH =
		"any-pointer-coarse:peer-data-[size=default]/menu-button:top-3 any-pointer-coarse:peer-data-[size=sm]/menu-button:top-2.5";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { SidebarMenuBadge as RawSidebarMenuBadge } from "#src/shadcn/sidebar/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawSidebarMenuBadge> = $props();
</script>

<RawSidebarMenuBadge bind:ref class={[TOUCH, CONTRAST_ON_ROW, className]} {...restProps} />
