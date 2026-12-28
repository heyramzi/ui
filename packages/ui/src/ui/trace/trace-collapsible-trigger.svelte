<script lang="ts" module>
	/** The arrow turns on the fold's own two times, so they end together. */
	const CARET = [
		"[&>[data-slot=trace-icon]:last-child_svg]:size-3.5",
		"[&>[data-slot=trace-icon]:last-child]:duration-(--fold-close-dur) aria-expanded:[&>[data-slot=trace-icon]:last-child]:duration-(--fold-open-dur)",
		"[&>[data-slot=trace-icon]:last-child]:ease-(--fold-ease) motion-reduce:[&>[data-slot=trace-icon]:last-child]:transition-none",
	];
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { TraceCollapsibleTrigger as RawTrigger } from "#src/shadcn/trace/index.js";
	import { FOCUS_RING } from "#src/ui/focus-ring.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawTrigger> = $props();
</script>

<RawTrigger
	bind:ref
	class={[
		FOCUS_RING,
		CARET,
		"any-pointer-coarse:min-h-11",
		"has-[[data-status=error]]:text-destructive-ink",
		className,
	]}
	{...restProps}
/>
