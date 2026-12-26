<script lang="ts">
	import { Avatar as AvatarPrimitive } from "bits-ui";
	import { cn } from "#src/lib/utils.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: AvatarPrimitive.FallbackProps = $props();
</script>

<AvatarPrimitive.Fallback
	bind:ref
	data-slot="avatar-fallback"
	class={cn(
		// A step past `bg-muted`, which is the canvas grey. Opaque, since avatars overlap in a group.
		"bg-[color-mix(in_oklab,var(--color-foreground)_5%,var(--color-muted))] text-muted-foreground rounded-full flex size-full items-center justify-center",
		// The letters follow the width: 11px under 24px, then 12, 14, 16 and 20px. `:where` holds
		// them at zero specificity, so any text size an app sets wins.
		"[:where(&)]:text-2xs @min-[1.5rem]/avatar:[:where(&)]:text-xs @min-[2rem]/avatar:[:where(&)]:text-sm @min-[3rem]/avatar:[:where(&)]:text-base @min-[4rem]/avatar:[:where(&)]:text-xl",
		className,
	)}
	{...restProps}
/>
