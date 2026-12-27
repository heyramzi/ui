<script lang="ts">
	import * as Sidebar from "#src/ui/sidebar/index.js";

	let { onOpenChange }: { onOpenChange?: (open: boolean) => void } = $props();
</script>

<Sidebar.Provider {onOpenChange}>
	<Sidebar.Root />
	<Sidebar.Trigger />
</Sidebar.Provider>
