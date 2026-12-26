<script lang="ts" module>
	export type KbdSize = "default" | "sm";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Kbd as RawKbd } from "#src/shadcn/kbd/index.js";

	let {
		ref = $bindable(null),
		class: className,
		size = "default",
		...restProps
	}: ComponentProps<typeof RawKbd> & {
		/** `sm` is 16px, for a button, a dense row or small text; `default` is 20px. */
		size?: KbdSize;
	} = $props();

	// `bg-muted` is the canvas grey, so a foreground wash. In a button both colours come from
	// the label. `:where` lets any class an app sets win.
	const COLORS = [
		"drop:bg-muted drop:text-muted-foreground",
		"drop:in-data-[slot=tooltip-content]:bg-background/20 drop:in-data-[slot=tooltip-content]:text-background drop:dark:in-data-[slot=tooltip-content]:bg-background/10",
		"[:where(&)]:bg-foreground/8 [:where(&)]:text-muted-foreground in-data-[slot=button]:[:where(&)]:bg-current/15 in-data-[slot=button]:[:where(&)]:text-current/80",
	];
</script>

<RawKbd
	bind:ref
	class={[COLORS, "tabular-nums", size === "sm" && "h-4 min-w-4 text-2xs", className]}
	{...restProps}
/>
