<script lang="ts">
	import "#src/shadcn/collapsible/fold.css";
	import * as Collapsible from "#src/shadcn/collapsible/index.js";
	import { cn, type WithoutChild } from "#src/lib/utils.js";
	import type { Collapsible as CollapsiblePrimitive } from "bits-ui";

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithoutChild<CollapsiblePrimitive.ContentProps> = $props();
</script>

<Collapsible.Content
	bind:ref
	data-slot="trace-collapsible-content"
	class="t-fold min-w-0"
	{...restProps}
>
	<div>
		<div
			data-slot="trace-collapsible-content-inner"
			class={cn(
				"mt-2 mb-1 ml-[calc(--spacing(2)_-_1px)] border-l pr-1 pl-4 leading-relaxed min-w-0 wrap-break-word text-muted-foreground",
				className
			)}
		>
			{@render children?.()}
		</div>
	</div>
</Collapsible.Content>
