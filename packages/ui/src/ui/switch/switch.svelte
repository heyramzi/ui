<script lang="ts" module>
	import { FOCUS_RING } from "#src/ui/focus-ring.js";

	const TRACK = [
		FOCUS_RING,
		"drop:focus-visible:border-ring drop:group-has-[:focus-visible]/field-label:ring-0 drop:group-has-[:focus-visible]/field-label:border-transparent",
		// As on a checkbox: a hovered off track stands out more, and an error is a red edge, no halo.
		"hover:not-disabled:data-unchecked:bg-[color-mix(in_oklab,var(--color-input),var(--color-foreground)_15%)]",
		"drop:aria-invalid:ring-3 drop:aria-invalid:ring-destructive/20 drop:dark:aria-invalid:ring-destructive/40 drop:dark:aria-invalid:border-destructive/50 aria-invalid:focus-visible:shadow-(--ring-focus-error)",
		"drop:shadow-xs drop:dark:data-unchecked:bg-input/80 data-[size=default]:h-[18px]",
		"transition-[background-color] duration-[var(--duration-quick)] ease-[var(--ease-smooth-out)]",
		// The hit area is 32px tall, and 44px under a thumb.
		"drop:after:-inset-y-2 after:top-1/2 after:h-[max(100%,2rem)] after:-translate-y-1/2 any-pointer-coarse:after:h-[max(100%,2.75rem)]",
	];

	/** shadcn takes no class for the thumb. Dark keeps shadcn's own colours for it. */
	const THUMB =
		"not-dark:*:data-[slot=switch-thumb]:bg-card *:data-[slot=switch-thumb]:duration-[var(--duration-medium)] *:data-[slot=switch-thumb]:ease-[var(--ease-smooth-out)]";

	/** High contrast mode drops every fill, so on and off looked the same. It keeps system colours. */
	const HIGH_CONTRAST =
		"forced-colors:data-checked:bg-[Highlight]! forced-colors:*:data-[slot=switch-thumb]:bg-[ButtonText]! forced-colors:data-checked:*:data-[slot=switch-thumb]:bg-[HighlightText]!";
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

<RawSwitch bind:ref bind:checked class={[TRACK, THUMB, HIGH_CONTRAST, className]} {...restProps} />
