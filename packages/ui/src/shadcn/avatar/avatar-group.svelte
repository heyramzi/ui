<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn, type WithElementRef } from "#src/lib/utils.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> = $props();
</script>

<div
	bind:this={ref}
	data-slot="avatar-group"
	class={cn(
		// The overlap and the ring stop short of the next letters: at 8px they cut the W off "BW".
		// The ring is the card's, because a group sits on a card or a panel far more than the canvas.
		"cn-avatar-group *:data-[slot=avatar]:ring-card group/avatar-group flex -space-x-1 has-data-[size=xs]:-space-x-0.5 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:data-[size=xs]:ring-1",
		className,
	)}
	{...restProps}
>
	{@render children?.()}
</div>
