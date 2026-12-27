<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { slidingPill } from "#src/lib/sliding-pill.js";
	import { TabsList as Raw } from "#src/shadcn/tabs/index.js";

	let {
		ref = $bindable(null),
		class: className,
		size = "default",
		children,
		...restProps
	}: Omit<ComponentProps<typeof Raw>, "variant"> & {
		/** Same steps as Button: sm 28, default 32, lg 36, and 44 for a finger. */
		size?: "sm" | "default" | "lg";
	} = $props();
</script>

<Raw
	bind:ref
	data-size={size}
	class={[
		"drop:group-data-horizontal/tabs:h-9 drop:group-data-vertical/tabs:h-fit drop:group-data-vertical/tabs:flex-col",
		"relative data-[size=default]:h-8 data-[size=lg]:h-9 data-[size=sm]:h-7 any-pointer-coarse:min-h-11",
		// A row too wide for its place scrolls sideways. It starts at the first tab, since a centred
		// row puts its start out of reach.
		"max-w-full justify-start [scrollbar-width:none] group-data-horizontal/tabs:overflow-x-auto",
		className,
	]}
	{...restProps}
>
	<!-- Zero width until the attachment measures, so a server-rendered list
	     shows the trigger's own active background and never an empty pill. -->
	<span
		aria-hidden="true"
		class="pointer-events-none absolute inset-y-[3px] left-0 z-0 w-0 rounded-[calc(var(--radius-lg)-3px)] border border-transparent bg-card opacity-0 shadow-btn transition-[transform,width,opacity] duration-[var(--duration-fast)] ease-[var(--ease-smooth-out)] will-change-transform motion-reduce:transition-opacity dark:bg-input/30"
		{@attach slidingPill}
	></span>
	{@render children?.()}
</Raw>
