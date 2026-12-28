<script lang="ts" module>
	/** The kit's focus ring and a finger's 44px, on a bubble that is a button or a link. shadcn turned
	 * the outline off, and high contrast mode draws no other ring. */
	const PRESSABLE =
		"drop:[button,a]:outline-none drop:[button,a]:focus-visible:ring-3 drop:[button,a]:focus-visible:ring-ring/50 [button,a]:focus-visible:shadow-(--ring-focus) [button,a]:any-pointer-coarse:py-2.5";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { BubbleContent as RawBubbleContent } from "#src/shadcn/message/bubble.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawBubbleContent> = $props();
</script>

<RawBubbleContent bind:ref class={[PRESSABLE, className]} {...restProps} />
