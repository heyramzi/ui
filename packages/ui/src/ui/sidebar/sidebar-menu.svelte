<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { SidebarMenu as RawSidebarMenu } from "#src/shadcn/sidebar/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawSidebarMenu> = $props();
</script>

<RawSidebarMenu bind:ref class={["gap-0.5", className]} {...restProps} />
