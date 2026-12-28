<script lang="ts" module>
	export type SelectTriggerSize = "default" | "sm";

	const HEIGHT =
		"drop:data-[size=default]:h-9 drop:data-[size=sm]:h-8 relative h-(--control-height) py-1 text-base md:text-sm";

	/** 28px, with 32px to click. A finger gets 40px, as on a small Button. */
	const SM =
		"h-7 text-(length:--text-control) md:text-(length:--text-control) after:absolute after:top-1/2 after:left-0 after:h-[max(100%,2rem)] after:w-full after:-translate-y-1/2 any-pointer-coarse:h-10 any-pointer-coarse:text-(length:--text-control)";

	/** Turns over while the list is open, so the trigger says which way it goes. */
	const CARET =
		"[&>svg:last-child]:size-3.5 [&>svg:last-child]:transition-transform [&>svg:last-child]:duration-[var(--duration-fast)] [&>svg:last-child]:ease-[var(--ease-smooth-out)] data-[state=open]:[&>svg:last-child]:rotate-180 motion-reduce:[&>svg:last-child]:transition-none";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { SelectTrigger as RawTrigger } from "#src/shadcn/select/index.js";
	import { FIELD } from "#src/ui/field-states.js";

	let {
		ref = $bindable(null),
		class: className,
		size = "default",
		...restProps
	}: Omit<ComponentProps<typeof RawTrigger>, "size"> & {
		/** `sm` is 28px, for a toolbar or a dense row; `default` is 32px. */
		size?: SelectTriggerSize;
	} = $props();
</script>

<RawTrigger
	bind:ref
	{size}
	class={[HEIGHT, FIELD, "drop:dark:hover:bg-input/50", CARET, size === "sm" && SM, className]}
	{...restProps}
/>
