<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import type { Snippet } from "svelte";
	import SectionLabel from "#src/components/section-header/section-label.svelte";
	import { workLooks } from "#src/components/work-parts/looks.js";
	import { cn } from "#src/lib/utils.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		// The fixed top of a queue rail: label, filter, search. A fixed height, so
		// rows start on the same line on every queue page.
		label?: string;
		// A low-emphasis control beside the label (compose, refresh).
		action?: Snippet;
		// The filter, the search, whatever narrows the list. Optional: a rail of four
		// records has nothing to narrow, and an empty strip under the label is chrome.
		children?: Snippet;
		class?: string;
	}

	// =========================
	// PROPS
	// =========================
	let { label, action, children, class: className }: Props = $props();
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<!-- No line under it: the head and the rows sit on one grey surface, and space parts them. -->
<div class={cn("shrink-0 space-y-2 px-3 pt-2.5 pb-1.5", workLooks.railWell, className)}>
	{#if label || action}
		<div class="flex min-h-7 items-center justify-between gap-2 pl-1">
			{#if label}
				<SectionLabel>{label}</SectionLabel>
			{:else}
				<span></span>
			{/if}
			{#if action}
				{@render action()}
			{/if}
		</div>
	{/if}
	{#if children}
		{@render children()}
	{/if}
</div>
