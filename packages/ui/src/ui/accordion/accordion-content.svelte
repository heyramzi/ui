<script lang="ts" module>
	/** shadcn's inner box becomes the plain one a fold needs. Its padding and its text styles move
	 * to the box inside, where a caller's class can still win. */
	const PLAIN =
		"drop:pt-0 drop:pb-4 drop:[&_p:not(:last-child)]:mb-4 drop:[&_a]:underline drop:[&_a]:underline-offset-3 drop:[&_a]:hover:text-foreground";

	/** Only a link with no class of its own: a list of rows in an answer brings its look. Svelte
	 * puts its `svelte-` hash on a plain link too. */
	const LINKS =
		"[:where(&_a:is(:not([class]),[class^=svelte-]))]:underline [:where(&_a:is(:not([class]),[class^=svelte-]))]:underline-offset-3 [:where(&_a:is(:not([class]),[class^=svelte-]):hover)]:text-foreground";
</script>

<script lang="ts">
	import "#src/ui/collapsible/fold.css";
	import type { ComponentProps } from "svelte";
	import { cn } from "#src/lib/utils.js";
	import { AccordionContent as RawContent } from "#src/shadcn/accordion/index.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: ComponentProps<typeof RawContent> = $props();
</script>

<!-- shadcn takes no class for the box that folds, so an attribute puts it on `t-fold`'s rules. -->
<RawContent bind:ref data-t-fold class={PLAIN} {...restProps}>
	<div class={cn("pb-4 [&_p:not(:last-child)]:mb-4", LINKS, className)}>
		{@render children?.()}
	</div>
</RawContent>
