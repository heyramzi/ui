<script lang="ts" module>
	const BAND =
		"data-band:border-border data-band:bg-muted/50 data-band:mt-2 data-band:border-t data-band:mx-[calc(-1*var(--dialog-pad))] data-band:mb-[calc(-1*var(--dialog-pad))] data-band:px-(--dialog-pad) data-band:py-4";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { AlertDialogFooter as RawFooter } from "#src/shadcn/alert-dialog/index.js";

	let {
		ref = $bindable(null),
		class: className,
		band = false,
		...restProps
	}: ComponentProps<typeof RawFooter> & {
		/** A hairline and a quiet surface out to both edges and the bottom corners. Last child only. */
		band?: boolean;
	} = $props();
</script>

<RawFooter
	bind:ref
	data-band={band || undefined}
	class={["sm:items-center", BAND, className]}
	{...restProps}
/>
