<script lang="ts">
	import { Dialog as DialogPrimitive } from "bits-ui";
	import { X } from "phosphor-svelte";
	import type { ComponentProps } from "svelte";
	import { cn } from "#src/lib/utils.js";
	import {
		DialogClose,
		DialogPortal,
		type DialogContent as RawContent,
	} from "#src/shadcn/dialog/index.js";
	import { Button } from "#src/ui/button/index.js";
	import DialogOverlay from "#src/ui/dialog/dialog-overlay.svelte";

	let {
		ref = $bindable(null),
		class: className,
		portalProps,
		children,
		showCloseButton = true,
		closeLabel = "Close",
		overlayClass,
		...restProps
	}: ComponentProps<typeof RawContent> & {
		/** What a screen reader calls the built-in close button, in the app's language. */
		closeLabel?: string;
		/** Classes for the backdrop this dialog mounts, which is its sibling in the
		 *  portal and so cannot be reached from the content's own class. */
		overlayClass?: string;
	} = $props();
</script>

<!-- WHY bits-ui and not shadcn's content: that one mounts its own backdrop and hands it no class,
     and apps restyle theirs through `overlayClass`. The rest of the dialog wraps shadcn's parts. -->
<DialogPortal {...portalProps}>
	<DialogOverlay class={overlayClass} />
	<DialogPrimitive.Content
		bind:ref
		data-slot="dialog-content"
		data-close={showCloseButton || undefined}
		class={cn(
			// The popover surface, white on light: `bg-background` is the grey canvas now. The edge
			// and the depth both come from `shadow-edge-overlay`, so no ring draws a second line.
			"t-modal bg-popover text-popover-foreground shadow-edge-overlay fixed z-50 grid w-full gap-4 text-sm outline-none",
			// WHY: on a phone a centered card puts its controls at the top of the reach arc and leaves the on-screen keyboard fighting it for the middle of the screen.

			// Below sm the dialog docks to the bottom edge instead, scrolls inside itself, and clears the home indicator.
			"right-0 bottom-0 left-0 max-h-[88svh] overflow-y-auto overscroll-contain rounded-t-2xl rounded-b-none",
			// With a `Dialog.Body` only the fields scroll: the title, the X and the buttons stay put.
			"has-data-[slot=dialog-body]:flex has-data-[slot=dialog-body]:flex-col",
			// One `--dialog-pad` for header, close button and footer. A single `p-` class, since a
			// caller's `p-0` once cancelled only the phone padding of `p-4 sm:p-6`.
			"[--dialog-pad:1rem] sm:[--dialog-pad:1.5rem] p-(--dialog-pad) pb-[max(var(--dialog-pad),env(safe-area-inset-bottom))]",
			"sm:top-1/2 sm:right-auto sm:bottom-auto sm:left-1/2 sm:max-h-[calc(100svh-4rem)] sm:max-w-md sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl",
			className,
		)}
		{...restProps}
	>
		{@render children?.()}
		{#if showCloseButton}
			<DialogClose>
				{#snippet child({ props })}
					<!-- Centred on the title's 24px line, the glyph's right edge on the content edge.
				     The button is 28px, and 40px for a finger. -->
					<Button
						variant="ghost"
						class="absolute top-[calc(var(--dialog-pad)-0.125rem)] right-[calc(var(--dialog-pad)-0.375rem)] any-pointer-coarse:top-[calc(var(--dialog-pad)-0.5rem)] any-pointer-coarse:right-[calc(var(--dialog-pad)-0.75rem)]"
						size="sm"
						icon
						{...props}
					>
						<X aria-hidden="true" size={16} />
						<span class="sr-only">{closeLabel}</span>
					</Button>
				{/snippet}
			</DialogClose>
		{/if}
	</DialogPrimitive.Content>
</DialogPortal>
