<script lang="ts" module>
	/** Trace and Reasoning put the fold on themselves, with a box of their own inside. */
	const OWN_FOLD = /(?:^|\s)t-fold(?!\S)/;
</script>

<script lang="ts">
	import "#src/ui/collapsible/fold.css";
	import type { ComponentProps } from "svelte";
	import { cn } from "#src/lib/utils.js";
	import { CollapsibleContent as RawContent } from "#src/shadcn/collapsible/index.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		child,
		forceMount,
		...restProps
	}: ComponentProps<typeof RawContent> = $props();

	// `child` and `forceMount` are how bits-ui hands the closed state to the app.
	const own = $derived(Boolean(child || forceMount) || OWN_FOLD.test(cn(className)));
</script>

{#if own}
	<RawContent bind:ref class={className} {children} {child} {forceMount} {...restProps} />
{:else}
	<RawContent bind:ref class="t-fold" {...restProps}>
		<div>
			<div class={className}>{@render children?.()}</div>
		</div>
	</RawContent>
{/if}
