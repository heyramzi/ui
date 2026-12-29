<script lang="ts" module>
	export type AvatarSize = "2xs" | "xs" | "sm" | "default" | "lg";

	/** Plain classes, so an app's own `size-7` replaces ours. */
	const SIZE: Record<AvatarSize, string> = {
		"2xs": "size-4",
		xs: "size-5",
		sm: "size-6",
		default: "size-8",
		lg: "size-10",
	};

	/** A logo is drawn whole, with no edge over it: many are transparent, and a ring would box them.
	 * High contrast mode drops the tile under a letter, so there the letter gets the edge back. */
	const SQUARE =
		"drop:rounded-full rounded-xs after:hidden after:rounded-xs forced-colors:has-[[data-slot=avatar-fallback]:not([data-status=loaded])]:after:block *:data-[slot=avatar-image]:rounded-none *:data-[slot=avatar-image]:object-contain *:data-[slot=avatar-fallback]:rounded-xs";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { initial, initials } from "#src/lib/initials.js";
	import { Avatar as RawAvatar } from "#src/shadcn/avatar/index.js";
	import Fallback from "#src/ui/avatar/avatar-fallback.svelte";

	let {
		ref = $bindable(null),
		loadingStatus = $bindable("loading"),
		size = "default",
		shape = "circle",
		name,
		src,
		class: className,
		children,
		...restProps
	}: Omit<ComponentProps<typeof RawAvatar>, "size"> & {
		/**
		 * `2xs` is 16px, `xs` 20px, `sm` 24px, `default` 32px, `lg` 40px. A `size-*` class sets any
		 * other size, and the letters follow it.
		 */
		size?: AvatarSize;
		/** `circle` crops a face, `square` fits a logo whole. */
		shape?: "circle" | "square";
		/**
		 * Draws the whole avatar with no parts inside: `src`, or the name's letters when there's no
		 * file or it's broken. It's hidden from screen readers, because the name sits beside it.
		 */
		name?: string;
		src?: string | null;
	} = $props();

	/** The file that failed, so a later one gets its own chance to load. */
	let broken = $state<string | null>(null);
	/** Two letters press against the edge under 24px, and a logo's stand-in is one. */
	const letters = $derived(
		size === "2xs" || size === "xs" || shape === "square" ? initial : initials,
	);
</script>

<!-- A container, so the fallback reads the width drawn and not the prop. shadcn uses `size` for
     this attribute alone and has neither `xs` nor `2xs`. -->
<RawAvatar
	bind:ref
	bind:loadingStatus
	data-size={size}
	data-shape={shape}
	aria-hidden={name === undefined ? undefined : "true"}
	class={[
		"drop:data-[size=lg]:size-10 drop:data-[size=sm]:size-6 @container/avatar",
		SIZE[size],
		shape === "square" && SQUARE,
		// The edge blends with what's under it. On a dark contrast theme that hid it in a light app.
		"forced-colors:after:mix-blend-normal!",
		className,
	]}
	{...restProps}
>
	{#if children}
		{@render children()}
	{:else if src && broken !== src}
		<!-- A plain image: it's in the server's HTML, and no letter flashes under a logo as it loads. -->
		<img
			{src}
			alt=""
			loading="lazy"
			referrerpolicy="no-referrer"
			data-slot="avatar-image"
			class="aspect-square size-full rounded-full object-cover"
			onerror={() => (broken = src)}
		/>
	{:else if name !== undefined}
		<Fallback class="font-medium">{letters(name, "")}</Fallback>
	{/if}
</RawAvatar>
