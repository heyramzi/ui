<script lang="ts" module>
	import type { BubbleVariant } from "#src/shadcn/message/bubble.js";

	const LOOK: Partial<Record<NonNullable<BubbleVariant>, string>> = {
		// The canvas is grey, so an outlined bubble takes the card's white.
		outline: "*:data-[slot=bubble-content]:bg-card",
		destructive: "*:data-[slot=bubble-content]:text-destructive-ink",
		// High contrast mode draws every clear border, so a bubble with no box got one.
		ghost: "*:data-[slot=bubble-content]:forced-colors:border-0",
	};
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Bubble as RawBubble } from "#src/shadcn/message/bubble.js";

	let {
		ref = $bindable(null),
		class: className,
		variant = "default",
		...restProps
	}: ComponentProps<typeof RawBubble> = $props();
</script>

<RawBubble bind:ref {variant} class={[LOOK[variant], className]} {...restProps} />
