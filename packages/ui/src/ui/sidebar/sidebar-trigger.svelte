<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { SidebarSimple } from "phosphor-svelte";
	import { useSidebar } from "#src/ui/sidebar/sidebar-state.svelte.js";
	import { Button } from "#src/ui/button/index.js";
	import { getSidebarId } from "#src/ui/sidebar/sidebar-id.js";

	let {
		ref = $bindable(null),
		onclick,
		...restProps
	}: ComponentProps<typeof Button> & {
		onclick?: (e: MouseEvent) => void;
	} = $props();

	const sidebar = useSidebar();
	const id = getSidebarId();
</script>

<!-- shadcn's trigger is its Button with a slot, so ours is our Button with the same slot. It says
     whether the sidebar it controls is showing: the sheet on a phone, the panel otherwise. -->
<Button
	bind:ref
	data-sidebar="trigger"
	data-slot="sidebar-trigger"
	variant="ghost"
	size="sm"
	icon
	type="button"
	aria-expanded={sidebar.isMobile ? sidebar.openMobile : sidebar.open}
	aria-controls={id}
	onclick={(e) => {
		onclick?.(e);
		sidebar.toggle();
	}}
	{...restProps}
>
	<SidebarSimple aria-hidden="true" size={16} />
	<span class="sr-only">Toggle Sidebar</span>
</Button>
