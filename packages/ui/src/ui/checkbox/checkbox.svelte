<script lang="ts" module>
	import { CHOICE } from "#src/ui/choice-states.js";

	/** Some of a list is ticked. Filled like a tick, because a dash alone read as an empty box. */
	const SOME =
		"data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground dark:data-[state=indeterminate]:bg-primary";

	/** A filled box answers hover as a primary button does. Its edge goes, so the fill is one tone. */
	const FILLED_HOVER =
		"hover:[&:not([data-state=unchecked],:disabled,[aria-invalid=true])]:border-transparent hover:[&:not([data-state=unchecked],:disabled)]:bg-primary/90";

	const LOOK = [
		CHOICE,
		SOME,
		FILLED_HOVER,
		"drop:shadow-xs drop:transition-shadow",
		"rounded-sm any-pointer-coarse:after:-inset-[15px]",
		"transition-[background-color,border-color] duration-[var(--duration-quick)] ease-[var(--ease-smooth-out)]",
	];
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Checkbox as RawCheckbox } from "#src/shadcn/checkbox/index.js";

	let {
		ref = $bindable(null),
		checked = $bindable(false),
		indeterminate = $bindable(false),
		class: className,
		...restProps
	}: ComponentProps<typeof RawCheckbox> = $props();
</script>

<RawCheckbox bind:ref bind:checked bind:indeterminate class={[LOOK, className]} {...restProps} />
