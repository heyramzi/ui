<script lang="ts" module>
	import {
		badgeVariants,
		type BadgeSize,
		type BadgeVariant,
	} from "#src/shadcn/badge/badge-variants.js";

	export { badgeVariants, type BadgeSize, type BadgeVariant };
</script>

<script lang="ts">
	import type { HTMLAnchorAttributes } from "svelte/elements";
	import { cn, type WithElementRef } from "#src/lib/utils.js";
	import { TONE_CLASS, type Tone } from "#src/lib/tone.js";

	let {
		ref = $bindable(null),
		href,
		class: className,
		variant = "default",
		size = "default",
		tone,
		children,
		...restProps
	}: WithElementRef<HTMLAnchorAttributes> & {
		variant?: BadgeVariant;
		/** `sm` is 16px, for a dense row or beside small text; `default` is 20px. */
		size?: BadgeSize;
		/** The severity scale. Draws an outlined chip in the tone's colours and ignores `variant`. */
		tone?: Tone;
	} = $props();
</script>

<svelte:element
	this={href ? "a" : "span"}
	bind:this={ref}
	data-slot="badge"
	{href}
	class={cn(
		badgeVariants({ variant: tone ? "outline" : variant, size }),
		// The hover deepens the tone's own tint, where the outline's grey wash would replace it.
		tone && [TONE_CLASS[tone], "[a]:hover:bg-current/15"],
		className,
	)}
	{...restProps}
>
	{@render children?.()}
</svelte:element>
