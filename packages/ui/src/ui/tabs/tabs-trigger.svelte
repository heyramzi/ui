<script lang="ts" module>
	import { FOCUS_RING } from "#src/ui/focus-ring.js";

	/** Muted at rest, foreground on hover and when active, so each state reads stronger than rest. */
	const INK =
		"drop:dark:text-muted-foreground drop:dark:hover:text-foreground text-muted-foreground transition-[color] duration-[var(--duration-quick)] ease-[var(--ease-smooth-out)] data-[state=active]:text-foreground";

	/** The active tab's surface, until the pill has measured and draws it. */
	const SURFACE = [
		"drop:group-data-[variant=default]/tabs-list:data-active:shadow-sm drop:data-active:bg-background drop:data-active:text-foreground drop:dark:data-active:border-input drop:dark:data-active:bg-input/30 drop:dark:data-active:text-foreground",
		"data-[state=active]:bg-card data-[state=active]:shadow-btn dark:data-[state=active]:bg-input/30",
		"group-data-[pill=on]/tabs-list:data-[state=active]:border-transparent group-data-[pill=on]/tabs-list:data-[state=active]:bg-transparent group-data-[pill=on]/tabs-list:data-[state=active]:shadow-none dark:group-data-[pill=on]/tabs-list:data-[state=active]:bg-transparent",
	];

	const RING = [
		FOCUS_RING,
		"drop:focus-visible:border-ring drop:focus-visible:outline-1 drop:focus-visible:outline-ring outline-none focus-visible:data-[state=active]:shadow-(--ring-focus)",
	];

	/** 32px to click and 44px to touch, whatever the list's height. shadcn's underline goes. */
	const HIT = [
		"drop:after:bg-foreground drop:after:opacity-0 drop:after:transition-opacity drop:group-data-horizontal/tabs:after:inset-x-0 drop:group-data-horizontal/tabs:after:bottom-[-5px] drop:group-data-horizontal/tabs:after:h-0.5 drop:group-data-vertical/tabs:after:inset-y-0 drop:group-data-vertical/tabs:after:-right-1 drop:group-data-vertical/tabs:after:w-0.5",
		"after:top-1/2 after:left-0 after:h-[max(100%,2rem)] after:w-full after:-translate-y-1/2 any-pointer-coarse:after:h-[max(100%,2.75rem)]",
	];

	const BOX =
		"drop:py-1 drop:has-data-[icon=inline-end]:pr-1.5 drop:has-data-[icon=inline-start]:pl-1.5 drop:group-data-vertical/tabs:w-full drop:group-data-vertical/tabs:justify-start z-[1] h-full rounded-[calc(var(--radius-lg)-3px)] group-data-[size=sm]/tabs-list:text-(length:--text-control)";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { TabsTrigger as Raw } from "#src/shadcn/tabs/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<Raw bind:ref class={[BOX, INK, SURFACE, RING, HIT, className]} {...restProps} />
