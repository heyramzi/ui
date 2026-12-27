<script lang="ts" module>
	/** The kit's focus ring, on a bubble that is a button or a link. */
	const RING =
		"drop:[button,a]:focus-visible:ring-3 drop:[button,a]:focus-visible:ring-ring/50 [button,a]:focus-visible:shadow-(--ring-focus)";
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

<RawBubbleContent bind:ref class={[RING, className]} {...restProps} />
