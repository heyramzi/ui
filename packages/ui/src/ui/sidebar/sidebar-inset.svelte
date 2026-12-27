<script lang="ts" module>
	/** From `lg`, where the sidebar stands beside it, the page is a white sheet on the canvas. */
	const LOOK =
		"drop:md:peer-data-[variant=inset]:m-2 drop:md:peer-data-[variant=inset]:ml-0 drop:md:peer-data-[variant=inset]:rounded-xl drop:md:peer-data-[variant=inset]:shadow-sm drop:md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2 lg:peer-data-[variant=inset]:m-2 lg:peer-data-[variant=inset]:ml-0 lg:peer-data-[variant=inset]:rounded-3xl lg:peer-data-[variant=inset]:bg-card lg:peer-data-[variant=inset]:shadow-card lg:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2 min-h-0 transition-[margin] duration-[var(--duration-fast)] ease-[var(--ease-smooth-out)] motion-reduce:transition-none";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { SidebarInset as RawSidebarInset } from "#src/shadcn/sidebar/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawSidebarInset> = $props();
</script>

<RawSidebarInset bind:ref class={[LOOK, className]} {...restProps} />
