<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { TONE_CLASS, type Tone } from "#src/lib/tone.js";
	import { Badge as RawBadge } from "#src/shadcn/badge/index.js";
	import { badgeChanges, type BadgeSize, type BadgeVariant } from "#src/ui/badge/badge-variants.js";

	let {
		ref = $bindable(null),
		class: className,
		variant = "default",
		size = "default",
		tone,
		...restProps
	}: Omit<ComponentProps<typeof RawBadge>, "variant"> & {
		variant?: BadgeVariant;
		/** `sm` is 16px, for a dense row or beside small text; `default` is 20px. */
		size?: BadgeSize;
		/** The severity scale. Draws an outlined chip in the tone's colours and ignores `variant`. */
		tone?: Tone;
	} = $props();

	const look = $derived(tone ? "outline" : variant);
</script>

<!-- The hover deepens the tone's own tint, where the outline's grey wash would replace it. -->
<RawBadge
	bind:ref
	variant={look}
	class={[
		badgeChanges({ variant: look, size }),
		tone && [TONE_CLASS[tone], "[a]:hover:bg-current/15"],
		className,
	]}
	{...restProps}
/>
