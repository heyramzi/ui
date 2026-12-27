<script lang="ts" module>
	/** shadcn's inner box becomes the plain one a fold needs. Its line and its spacing move to the
	 * box inside, or the fold never closes all the way. */
	const PLAIN =
		"drop:mt-2 drop:mb-1 drop:ml-[calc(--spacing(2)_-_1px)] drop:border-l drop:pr-1 drop:pl-4";
</script>

<script lang="ts">
	import "#src/ui/collapsible/fold.css";
	import type { ComponentProps } from "svelte";
	import { cn } from "#src/lib/utils.js";
	import { TraceCollapsibleContent as RawContent } from "#src/shadcn/trace/index.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: ComponentProps<typeof RawContent> = $props();
</script>

<!-- shadcn takes no class for the box that folds: an attribute puts it on `t-fold`'s rules, and the
     style lets an open one show a focus ring at its edge. -->
<RawContent bind:ref data-t-fold style="overflow: visible" class={PLAIN} {...restProps}>
	<div class={cn("mt-2 mb-1 ml-[calc(--spacing(2)-1px)] border-l pr-1 pl-4", className)}>
		{@render children?.()}
	</div>
</RawContent>
