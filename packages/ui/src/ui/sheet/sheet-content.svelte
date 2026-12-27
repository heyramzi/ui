<script lang="ts" module>
	// Sheets slide in from the left, right or bottom. `top` never had a caller.
	export type Side = "left" | "right" | "bottom";

	/** The kit's slide, in place of shadcn's keyframes, which can't turn back halfway. */
	const MOTION =
		"drop:transition drop:duration-200 drop:ease-in-out drop:data-open:animate-in drop:data-open:fade-in-0 drop:data-[side=bottom]:data-open:slide-in-from-bottom-10 drop:data-[side=left]:data-open:slide-in-from-left-10 drop:data-[side=right]:data-open:slide-in-from-right-10 drop:data-closed:animate-out drop:data-closed:fade-out-0 drop:data-[side=bottom]:data-closed:slide-out-to-bottom-10 drop:data-[side=left]:data-closed:slide-out-to-left-10 drop:data-[side=right]:data-closed:slide-out-to-right-10 t-sheet";

	/* shadcn places each side with `data-[side=x]:` classes, which outrank a caller's
	 * `sm:max-w-xl`, and tailwind-merge can't tell the two apart. Plain ones take their place. */
	const PLACED =
		"drop:data-[side=bottom]:inset-x-0 drop:data-[side=bottom]:bottom-0 drop:data-[side=bottom]:h-auto drop:data-[side=bottom]:border-t drop:data-[side=left]:inset-y-0 drop:data-[side=left]:left-0 drop:data-[side=left]:h-full drop:data-[side=left]:w-3/4 drop:data-[side=left]:border-r drop:data-[side=left]:sm:max-w-sm drop:data-[side=right]:inset-y-0 drop:data-[side=right]:right-0 drop:data-[side=right]:h-full drop:data-[side=right]:w-3/4 drop:data-[side=right]:border-l drop:data-[side=right]:sm:max-w-sm";

	const SIDE: Record<Side, string> = {
		// h-dvh: on iOS Safari h-full sizes a fixed panel to the taller layout viewport and
		// hides the footer. `shadow-edge-overlay` draws the hairline, so no side border.
		right: "inset-y-0 right-0 h-dvh w-3/4 sm:max-w-sm",
		left: "inset-y-0 left-0 h-dvh w-3/4 sm:max-w-sm",
		// Full width, capped at 80vh so the overlay stays visible. The safe-area
		// padding keeps the last row clear of the home indicator.
		bottom: "inset-x-0 bottom-0 max-h-[80vh] rounded-t-2xl pb-[env(safe-area-inset-bottom)]",
	};

	// Floating: an 8px inset (`2`) on the sheet's own sides, the height cut by both gutters,
	// and the overlay radius on every corner (DESIGN.md rule 2).
	const FLOATING: Record<Side, string> = {
		right: "sm:inset-y-2 sm:right-2 sm:h-[calc(100dvh-1rem)] sm:rounded-2xl",
		left: "sm:inset-y-2 sm:left-2 sm:h-[calc(100dvh-1rem)] sm:rounded-2xl",
		bottom: "sm:inset-x-2 sm:bottom-2 sm:rounded-2xl",
	};
</script>

<script lang="ts">
	import "#src/ui/sheet/sheet.css";
	import { X } from "phosphor-svelte";
	import type { ComponentProps } from "svelte";
	import { SheetClose, SheetContent as RawContent } from "#src/shadcn/sheet/index.js";
	import { Button } from "#src/ui/button/index.js";

	let {
		ref = $bindable(null),
		class: className,
		side = "right",
		showCloseButton = true,
		closeLabel = "Close",
		floating,
		children,
		...restProps
	}: Omit<ComponentProps<typeof RawContent>, "side"> & {
		side?: Side;
		/** What a screen reader calls the built-in close button, in the app's language. */
		closeLabel?: string;
		/**
		 * From `sm` up a left or right sheet floats 8px off the edge, like SidePanel;
		 * `floating={false}` keeps it flush. A phone stays full bleed for the width.
		 */
		floating?: boolean;
	} = $props();

	// Side sheets float unless a caller opts out; a bottom sheet stays docked.
	const floats = $derived(floating ?? side !== "bottom");
</script>

<!-- shadcn mounts the backdrop itself and hands it no class: animations/modal.css dresses it. Its
     close button always says "Close", so ours goes in with the children. -->
<RawContent
	bind:ref
	{side}
	showCloseButton={false}
	data-floating={floats || undefined}
	data-close={showCloseButton || undefined}
	class={[
		MOTION,
		PLACED,
		"drop:shadow-lg shadow-edge-overlay",
		SIDE[side],
		floats && FLOATING[side],
		className,
	]}
	{...restProps}
>
	{@render children?.()}
	{#if showCloseButton}
		<SheetClose>
			{#snippet child({ props })}
				<!-- Centred on the title's 24px line, the glyph's right edge 16px in like the text. -->
				<Button
					variant="ghost"
					class="absolute top-3.5 right-2.5 any-pointer-coarse:top-2 any-pointer-coarse:right-1"
					size="sm"
					icon
					{...props}
				>
					<X aria-hidden="true" size={16} />
					<span class="sr-only">{closeLabel}</span>
				</Button>
			{/snippet}
		</SheetClose>
	{/if}
</RawContent>
