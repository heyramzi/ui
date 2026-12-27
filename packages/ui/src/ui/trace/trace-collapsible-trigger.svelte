<script lang="ts" module>
	const CARET = "[&>[data-slot=trace-icon]:last-child_svg]:size-3.5";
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
	class={[FOCUS_RING, CARET, "has-[[data-status=error]]:text-destructive-ink", className]}
	{...restProps}
/>
