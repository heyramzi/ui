<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { SidebarContent as RawSidebarContent } from "#src/shadcn/sidebar/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawSidebarContent> = $props();
</script>

<RawSidebarContent bind:ref class={["gap-0", className]} {...restProps} />
