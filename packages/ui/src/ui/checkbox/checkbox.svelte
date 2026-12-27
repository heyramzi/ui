<script lang="ts" module>
	import { FOCUS_RING } from "#src/ui/focus-ring.js";

	// Inside a card label shadcn takes the ring off the box. Ours keeps it.
	const IN_CARD =
		"drop:group-has-[:focus-visible]/field-label:ring-0 drop:group-has-[:focus-visible]/field-label:not-data-checked:border-input drop:group-has-[:focus-visible]/field-label:data-checked:border-primary";

	const LOOK = [
		FOCUS_RING,
		IN_CARD,
		"drop:shadow-xs drop:transition-shadow",
		"rounded-sm shadow-btn not-data-checked:enabled:hover:border-foreground/60 any-pointer-coarse:after:-inset-[15px]",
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
