<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { AvatarGroup as RawGroup } from "#src/shadcn/avatar/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawGroup> = $props();
</script>

<RawGroup
	bind:ref
	class={[
		// The overlap and the ring stop short of the next letters: at 8px they cut the W off "BW".
		// The ring is the card's, because a group sits on a card or a panel far more than the canvas.
		"-space-x-1 has-data-[size=xs]:-space-x-0.5 *:data-[slot=avatar]:ring-card *:data-[slot=avatar]:data-[size=xs]:ring-1",
		className,
	]}
	{...restProps}
/>
