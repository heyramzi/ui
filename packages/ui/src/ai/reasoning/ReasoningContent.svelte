<script lang="ts" module>
	import type { Snippet } from "svelte";
	import type { Collapsible as CollapsiblePrimitive } from "bits-ui";

	export interface ReasoningContentProps extends CollapsiblePrimitive.ContentProps {
		children?: Snippet;
	}
</script>

<script lang="ts">
	import "#src/shadcn/collapsible/fold.css";
	import { cn } from "#src/lib/utils.js";
	import { CollapsibleContent } from "#src/shadcn/collapsible/index.js";

	let { class: className, children, ...rest }: ReasoningContentProps = $props();
</script>

<CollapsibleContent class="t-fold" {...rest}>
	<div>
		<div
			class={cn(
				"mt-3 border-l-2 pl-3 text-sm leading-relaxed",
				"border-[color:var(--border,rgba(0,0,0,0.1))] text-[color:var(--muted-foreground,#71717a)]",
				className,
			)}
		>
			{@render children?.()}
		</div>
	</div>
</CollapsibleContent>
