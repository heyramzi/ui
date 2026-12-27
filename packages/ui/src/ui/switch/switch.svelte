<script lang="ts" module>
	import { FOCUS_RING } from "#src/ui/focus-ring.js";

	const TRACK = [
		FOCUS_RING,
		"drop:focus-visible:border-ring drop:group-has-[:focus-visible]/field-label:ring-0 drop:group-has-[:focus-visible]/field-label:border-transparent",
		"drop:shadow-xs drop:dark:data-unchecked:bg-input/80 data-[size=default]:h-[18px]",
		"transition-[background-color] duration-[var(--duration-quick)] ease-[var(--ease-smooth-out)]",
		// The hit area is 32px tall, and 44px under a thumb.
		"drop:after:-inset-y-2 after:top-1/2 after:h-[max(100%,2rem)] after:-translate-y-1/2 any-pointer-coarse:after:h-[max(100%,2.75rem)]",
	];

	/** shadcn takes no class for the thumb. Dark keeps shadcn's own colours for it. */
	const THUMB =
		"not-dark:*:data-[slot=switch-thumb]:bg-card *:data-[slot=switch-thumb]:duration-[var(--duration-medium)] *:data-[slot=switch-thumb]:ease-[var(--ease-smooth-out)]";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Switch as RawSwitch } from "#src/shadcn/switch/index.js";

	let {
		ref = $bindable(null),
		checked = $bindable(false),
		class: className,
		...restProps
	}: ComponentProps<typeof RawSwitch> = $props();
</script>

<RawSwitch bind:ref bind:checked class={[TRACK, THUMB, className]} {...restProps} />
