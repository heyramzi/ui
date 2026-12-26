<script lang="ts" module>
	export type KbdSize = "default" | "sm";
</script>

<script lang="ts">
	import { cn, type WithElementRef } from "#src/lib/utils.js";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		ref = $bindable(null),
		class: className,
		size = "default",
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLElement>> & {
		/** `sm` is 16px, for a button, a dense row or small text; `default` is 20px. */
		size?: KbdSize;
	} = $props();

	const SIZE: Record<KbdSize, string> = {
		default: "h-5 min-w-5 text-xs",
		sm: "h-4 min-w-4 text-2xs",
	};
</script>

<kbd
	bind:this={ref}
	data-slot="kbd"
	class={cn(
		"pointer-events-none inline-flex w-fit items-center justify-center gap-1 rounded-sm px-1 font-sans font-medium tabular-nums select-none [&_svg:not([class*='size-'])]:size-3",
		// A foreground wash, because `bg-muted` is the canvas grey. In a button both colours come
		// from the label, so a key reads on a filled one. `:where` lets any class an app sets win.
		"[:where(&)]:bg-foreground/8 [:where(&)]:text-muted-foreground in-data-[slot=button]:[:where(&)]:bg-current/15 in-data-[slot=button]:[:where(&)]:text-current/80",
		SIZE[size],
		className,
	)}
	{...restProps}
>
	{@render children?.()}
</kbd>
