<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { AvatarFallback as RawFallback } from "#src/shadcn/avatar/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawFallback> = $props();
</script>

<RawFallback
	bind:ref
	class={[
		// A step past `bg-muted`, which is the canvas grey. Opaque, since avatars overlap in a group.
		"bg-[color-mix(in_oklab,var(--color-foreground)_5%,var(--color-muted))]",
		// The letters follow the width: 11px under 24px, then 12, 14, 16 and 20px. `:where` holds
		// them at zero specificity, so any text size an app sets wins.
		"drop:text-sm drop:group-data-[size=sm]/avatar:text-xs [:where(&)]:text-2xs @min-[1.5rem]/avatar:[:where(&)]:text-xs @min-[2rem]/avatar:[:where(&)]:text-sm @min-[3rem]/avatar:[:where(&)]:text-base @min-[4rem]/avatar:[:where(&)]:text-xl",
		// The photo appears under the initials and they fade off it. A new photo brings them back at once.
		"transition-[opacity,display] transition-discrete duration-(--duration-quick) ease-(--ease-smooth-out) data-[status=loaded]:absolute data-[status=loaded]:inset-0 data-[status=loaded]:opacity-0",
		className,
	]}
	{...restProps}
/>
