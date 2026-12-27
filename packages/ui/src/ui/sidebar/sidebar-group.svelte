<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { SidebarGroup as RawSidebarGroup } from "#src/shadcn/sidebar/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawSidebarGroup> = $props();
</script>

<RawSidebarGroup bind:ref class={["px-2 py-1", className]} {...restProps} />
