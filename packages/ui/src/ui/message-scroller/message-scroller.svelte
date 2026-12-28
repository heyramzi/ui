<script lang="ts" module>
	/** The thread takes focus, so the arrow keys scroll it. The box around it draws the ring, on the
	 * inside: this box clips one drawn outside, and the thread's own fade would wash out its foot. */
	const RING = [
		"has-[>[data-slot=message-scroller-viewport]:focus-visible]:shadow-(--ring-focus-inset)",
		"has-[>[data-slot=message-scroller-viewport]:focus-visible]:outline-2",
		"has-[>[data-slot=message-scroller-viewport]:focus-visible]:-outline-offset-2",
		"has-[>[data-slot=message-scroller-viewport]:focus-visible]:outline-ring",
		"has-[>[data-slot=message-scroller-viewport]:focus-visible]:outline-solid",
		"[&>[data-slot=message-scroller-viewport]:focus-visible]:shadow-none",
		"[&>[data-slot=message-scroller-viewport]:focus-visible]:outline-none",
	];
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { MessageScroller as RawRoot } from "#src/shadcn/message-scroller/index.js";

	// Named, or the packed types can't spell out the raw part's props.
	interface Props extends ComponentProps<typeof RawRoot> {}

	let { ref = $bindable(null), class: className, ...restProps }: Props = $props();
</script>

<RawRoot bind:ref class={[RING, className]} {...restProps} />
