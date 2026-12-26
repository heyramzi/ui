<script lang="ts" module>
	export type AvatarSize = "xs" | "sm" | "default" | "lg";
</script>

<script lang="ts">
	import { Avatar as AvatarPrimitive } from "bits-ui";
	import { cn } from "#src/lib/utils.js";

	let {
		ref = $bindable(null),
		loadingStatus = $bindable("loading"),
		size = "default",
		class: className,
		...restProps
	}: AvatarPrimitive.RootProps & {
		/**
		 * `xs` is 20px, `sm` 24px, `default` 32px, `lg` 40px. A `size-*` class sets any other size,
		 * and the initials follow it.
		 */
		size?: AvatarSize;
	} = $props();

	// Plain classes, so an app's own `size-7` replaces ours.
	const SIZE: Record<AvatarSize, string> = {
		xs: "size-5",
		sm: "size-6",
		default: "size-8",
		lg: "size-10",
	};
</script>

<AvatarPrimitive.Root
	bind:ref
	bind:loadingStatus
	data-slot="avatar"
	data-size={size}
	class={cn(
		// A container, so the fallback reads the width drawn and not the prop.
		"@container/avatar rounded-full after:rounded-full after:border-border group/avatar relative flex shrink-0 select-none after:absolute after:inset-0 after:border after:mix-blend-darken dark:after:mix-blend-lighten",
		SIZE[size],
		className,
	)}
	{...restProps}
/>
