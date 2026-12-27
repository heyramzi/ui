<script lang="ts" module>
	/** The bottom margin matches the content's bottom padding, safe area included, so the surface
	 * reaches the edge on a phone docked over the home indicator too. */
	const BAND =
		"data-band:border-border data-band:bg-muted/50 data-band:mt-2 data-band:border-t data-band:mx-[calc(-1*var(--dialog-pad))] data-band:px-(--dialog-pad) data-band:py-4 data-band:mb-[calc(-1*max(var(--dialog-pad),env(safe-area-inset-bottom)))] data-band:pb-[max(1rem,env(safe-area-inset-bottom))] sm:data-band:pb-4";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { DialogClose, DialogFooter as RawFooter } from "#src/shadcn/dialog/index.js";
	import { Button } from "#src/ui/button/index.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		showCloseButton = false,
		closeLabel = "Close",
		band = false,
		...restProps
	}: ComponentProps<typeof RawFooter> & {
		/** The close button's text, in the app's language. */
		closeLabel?: string;
		/**
		 * Draw the footer as a band: a hairline on top and a quiet surface out to both edges
		 * and the bottom corners. It cancels the content's `--dialog-pad` with a negative
		 * margin, so it only works as the content's last child. A bare `data-band` attribute
		 * does the same, for callers on a release that predates this prop.
		 */
		band?: boolean;
	} = $props();
</script>

<!-- shadcn's own close button always says "Close", so ours goes in with the children. It comes
     first, like a Cancel: the main button sits at the end, and on top on a phone. -->
<RawFooter
	bind:ref
	data-band={band || undefined}
	class={["sm:items-center", BAND, className]}
	{...restProps}
>
	{#if showCloseButton}
		<DialogClose data-slot="button">
			{#snippet child({ props })}
				<Button variant="outline" {...props}>{closeLabel}</Button>
			{/snippet}
		</DialogClose>
	{/if}
	{@render children?.()}
</RawFooter>
