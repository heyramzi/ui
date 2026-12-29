<script lang="ts">
	import type { ComponentProps } from "svelte";
	import * as Sidebar from "#src/ui/sidebar/index.js";

	let {
		onOpenChange,
		...root
	}: { onOpenChange?: (open: boolean) => void } & ComponentProps<typeof Sidebar.Root> = $props();
</script>

<Sidebar.Provider {onOpenChange}>
	<Sidebar.Root {...root}>
		<Sidebar.MenuButton isActive tooltipContent="Home">Home</Sidebar.MenuButton>
		<Sidebar.MenuButton tooltipContent="Inbox">Inbox</Sidebar.MenuButton>
	</Sidebar.Root>
	<Sidebar.Trigger />
</Sidebar.Provider>
