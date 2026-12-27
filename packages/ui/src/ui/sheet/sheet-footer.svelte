<script lang="ts" module>
	const BAND =
		"data-band:border-border data-band:bg-muted/50 data-band:border-t data-band:rounded-b-[inherit] data-band:flex-col-reverse data-band:sm:flex-row data-band:sm:justify-end";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { SheetFooter as RawFooter } from "#src/shadcn/sheet/index.js";

	let {
		ref = $bindable(null),
		class: className,
		band = false,
		...restProps
	}: ComponentProps<typeof RawFooter> & {
		/**
		 * A hairline on top and a quiet surface edge to edge, following the sheet's bottom
		 * corners when it floats. A bare `data-band` attribute does the same.
		 */
		band?: boolean;
	} = $props();
</script>

<RawFooter bind:ref data-band={band || undefined} class={[BAND, className]} {...restProps} />
