<script lang="ts">
	import "#src/animations/success-check.css";
	import type { HTMLAttributes } from "svelte/elements";
	import { cn, type WithElementRef } from "#src/lib/utils.js";

	let {
		ref = $bindable(null),
		bare = false,
		class: className,
		...restProps
	}: WithElementRef<Omit<HTMLAttributes<HTMLSpanElement>, "children">, HTMLSpanElement> & {
		/** Only the tick, for a small mark beside a word like Saved. */
		bare?: boolean;
	} = $props();
</script>

<!-- It plays when it mounts, so `{#if saved}` is all a caller writes. A `text-*` class colours it, and
     the words beside it say what worked, since a screen reader skips it. -->
<span
	bind:this={ref}
	aria-hidden="true"
	data-slot="success-check"
	class={cn(
		"t-success-check inline-block shrink-0",
		bare ? "size-4 text-success" : "t-success-disc size-10 rounded-full",
		className,
	)}
	{...restProps}
>
	<svg viewBox={bare ? "5.5 5.5 13 13" : "0 0 24 24"} fill="none" class="block size-full">
		<polyline class="t-success-tick" points="8 12.4 10.8 15.3 16 9.1" pathLength="1" />
	</svg>
</span>
