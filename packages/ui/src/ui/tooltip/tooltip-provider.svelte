<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { TooltipProvider as RawProvider } from "#src/shadcn/tooltip/index.js";
	import { markTooltipProvider } from "#src/ui/tooltip/context.js";

	// The first tooltip waits, so a pointer crossing a toolbar does not trail a
	// line of them. The next one inside the skip window arrives with no wait.
	let {
		delayDuration = 400,
		skipDelayDuration = 300,
		...restProps
	}: ComponentProps<typeof RawProvider> = $props();

	markTooltipProvider();
</script>

<RawProvider {delayDuration} {skipDelayDuration} {...restProps} />
