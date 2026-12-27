<script lang="ts" module>
	/** shadcn swaps two carets. One that turns over takes their place. */
	const RAW_CARETS = "[&>svg:nth-last-child(-n+2)]:hidden";

	/** The icon's middle on the middle of the first line, at any text size. */
	const ICON =
		"**:data-[slot=accordion-trigger-icon]:size-3.5 **:data-[slot=accordion-trigger-icon]:mt-[calc((1lh-0.875rem)/2)] hover:**:data-[slot=accordion-trigger-icon]:text-foreground";

	const RING =
		"drop:focus-visible:ring-3 drop:focus-visible:ring-ring/50 drop:focus-visible:border-ring focus-visible:shadow-none after:pointer-events-none after:absolute after:-inset-px after:rounded-[inherit] after:border after:border-transparent focus-visible:after:shadow-(--ring-focus)";

	/** The ring stands 8px off the text, which stays in line with the page. A trigger with its own
	 * side padding has that room already. */
	const PADDED = /(?:^|\s)(?:p|px|ps|pl)-/;
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { CaretDown } from "phosphor-svelte";
	import { cn } from "#src/lib/utils.js";
	import { AccordionTrigger as RawTrigger } from "#src/shadcn/accordion/index.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: ComponentProps<typeof RawTrigger> = $props();
</script>

<RawTrigger
	bind:ref
	class={[
		"drop:hover:underline gap-4 transition-[color,background-color,border-color] duration-[var(--duration-quick)] ease-[var(--ease-smooth-out)]",
		RAW_CARETS,
		ICON,
		RING,
		!PADDED.test(cn(className)) && "after:-inset-x-2",
		className,
	]}
	{...restProps}
>
	{@render children?.()}
	<CaretDown
		aria-hidden="true"
		data-slot="accordion-trigger-icon"
		class="pointer-events-none shrink-0 transition-[rotate,color] duration-(--fold-close-dur) ease-(--fold-ease) group-aria-expanded/accordion-trigger:rotate-180 group-aria-expanded/accordion-trigger:duration-(--fold-open-dur) motion-reduce:transition-none"
	/>
</RawTrigger>
