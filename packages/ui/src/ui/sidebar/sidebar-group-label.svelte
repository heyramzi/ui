<script lang="ts" module>
	import { CONTRAST } from "#src/ui/sidebar/sidebar-contrast.js";

	const LOOK =
		"drop:focus-visible:ring-2 focus-visible:shadow-(--ring-focus) text-sidebar-foreground/90 duration-[var(--duration-fast)] ease-[var(--ease-smooth-out)] group-data-[collapsible=icon]:pointer-events-none";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { SidebarGroupLabel as RawSidebarGroupLabel } from "#src/shadcn/sidebar/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawSidebarGroupLabel> = $props();
</script>

<RawSidebarGroupLabel bind:ref class={[LOOK, CONTRAST, className]} {...restProps} />
