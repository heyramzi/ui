<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import type { Snippet } from "svelte";
	import FoldArrow from "#src/components/work-parts/fold-arrow.svelte";
	import { Collapsible, CollapsibleContent } from "#src/ui/collapsible/index.js";
	import { ContextMenuGroup, ContextMenuItem } from "#src/ui/context-menu/index.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		/** The row that folds the others, and the group's name. */
		label: string;
		/** Drawn ahead of the label. */
		icon?: Snippet;
		open?: boolean;
		disabled?: boolean;
		/** The rows under it. */
		children: Snippet;
	}

	// =========================
	// PROPS
	// =========================
	let { label, icon, open = $bindable(false), disabled = false, children }: Props = $props();

	// =========================
	// STATE
	// =========================
	const id = $props.id();
	// The rows leave once the fold has closed: a hidden row would still stop the arrow keys.
	let kept = $state(false);

	// =========================
	// EFFECTS
	// =========================
	$effect(() => {
		if (open) kept = true;
	});
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<ContextMenuItem
	closeOnSelect={false}
	onSelect={() => (open = !open)}
	{disabled}
	aria-expanded={open}
	aria-controls={open ? id : undefined}
>
	{@render icon?.()}
	<span class="truncate">{label}</span>
	<FoldArrow {open} class="ml-auto text-muted-foreground" />
</ContextMenuItem>
<Collapsible bind:open onOpenChangeComplete={(isOpen) => (kept = isOpen)}>
	<CollapsibleContent>
		{#if open || kept}
			<!-- In by an icon and its gap, so the rows start under the label. -->
			<ContextMenuGroup {id} aria-label={label} class="pl-5.5">
				{@render children()}
			</ContextMenuGroup>
		{/if}
	</CollapsibleContent>
</Collapsible>
