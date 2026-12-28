<script lang="ts" module>
	export type AvatarSize = "xs" | "sm" | "default" | "lg";

	/** Plain classes, so an app's own `size-7` replaces ours. */
	const SIZE: Record<AvatarSize, string> = {
		xs: "size-5",
		sm: "size-6",
		default: "size-8",
		lg: "size-10",
	};
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Avatar as RawAvatar } from "#src/shadcn/avatar/index.js";

	let {
		ref = $bindable(null),
		loadingStatus = $bindable("loading"),
		size = "default",
		class: className,
		...restProps
	}: Omit<ComponentProps<typeof RawAvatar>, "size"> & {
		/**
		 * `xs` is 20px, `sm` 24px, `default` 32px, `lg` 40px. A `size-*` class sets any other size,
		 * and the initials follow it.
		 */
		size?: AvatarSize;
	} = $props();
</script>

<!-- A container, so the fallback reads the width drawn and not the prop. shadcn uses `size` for
     this attribute alone and has no `xs`. -->
<RawAvatar
	bind:ref
	bind:loadingStatus
	data-size={size}
	class={[
		"drop:data-[size=lg]:size-10 drop:data-[size=sm]:size-6 @container/avatar",
		SIZE[size],
		// The edge blends with what's under it. On a dark contrast theme that hid it in a light app.
		"forced-colors:after:mix-blend-normal!",
		className,
	]}
	{...restProps}
/>
