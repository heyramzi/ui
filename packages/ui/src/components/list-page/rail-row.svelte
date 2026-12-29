<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import { revealInScroller } from "#src/lib/reveal-in-scroller.js";
	import type { Snippet } from "svelte";
	import { getContext } from "svelte";
	import { workLooks } from "#src/components/work-parts/looks.js";
	import { cn } from "#src/lib/utils.js";
	import {
		MASTER_DETAIL_PANE,
		type MasterDetailPane,
	} from "#src/components/list-page/queue-rail.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		// One row shape for every queue rail, in a fixed order: identity, preview,
		// facts.
		title: string;
		selected?: boolean;
		onclick?: () => void;
		// Makes the row a link, for a record with its own url.
		href?: string;
		// A thumbnail or avatar ahead of the title.
		leading?: Snippet;
		// The record's state, at the end of the preview line. Never beside the title,
		// where it competes with the name.
		trailing?: Snippet;
		// One line of the record's own words, under the title.
		preview?: string | null;
		// Dot-separated facts under the preview. Falsy entries drop out.
		meta?: Array<string | null | undefined | false>;
		// Which fact gives up its width first. The others hold their full text, so
		// a date or a count never truncates to nonsense.
		metaTruncate?: "first" | "last";
		// Icons that qualify the facts (a waiting reply, a removed comment).
		metaTrail?: Snippet;
		// Controls that appear on hover, over the row's top-right corner.
		actions?: Snippet;
		// Long records (thread titles) need two lines to be recognisable.
		titleLines?: 1 | 2;
		// `compact` is a name over one line at 45px, for a list that has to fit one screen.
		density?: "default" | "compact";
		class?: string;
	}

	// =========================
	// PROPS
	// =========================
	let {
		title,
		selected = false,
		onclick,
		href,
		leading,
		trailing,
		preview,
		meta,
		metaTruncate = "first",
		metaTrail,
		actions,
		titleLines = 1,
		density = "default",
		class: className,
	}: Props = $props();

	// =========================
	// DERIVED
	// =========================
	let facts = $derived((meta ?? []).filter((item): item is string => Boolean(item)));
	let rowClass = $derived(
		cn(
			"t-press flex w-full items-start gap-3 px-3 text-left",
			density === "compact" ? "py-1 any-pointer-coarse:py-2.5" : "py-3 any-pointer-coarse:py-3.5",
			workLooks.row,
			selected ? "bg-card text-card-foreground shadow-card" : "group-hover/row:bg-foreground/4",
			"focus-visible:outline-hidden focus-visible:-outline-offset-2 focus-visible:shadow-(--ring-focus-inset)",
			// Room for the actions only where they always show; a hover-only reserve
			// cost every title 96px. The overlay below sits on its own surface instead.
			actions && "any-pointer-coarse:pr-24",
		),
	);

	// =========================
	// FUNCTIONS
	// =========================
	// Picking a row moves a phone from list to record. `undefined` outside a
	// `MasterDetail`, where a rail is just a list.
	let row = $state<HTMLDivElement>();

	// A row picked from a link, a shortcut or the next arrow can sit below the fold.
	$effect(() => {
		if (selected && row) revealInScroller(row);
	});

	let pane = getContext<MasterDetailPane | undefined>(MASTER_DETAIL_PANE);

	function select(event: MouseEvent) {
		const newTab = event.metaKey || event.ctrlKey || event.shiftKey;
		if (!selected && !newTab) pane?.toTop();
		onclick?.();
		// A link brings its record with the navigation. The open row goes nowhere, so it shows the pane.
		if (!href || (selected && !newTab)) pane?.open();
	}
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
{#snippet content()}
	{#if leading}
		<span class="shrink-0">{@render leading()}</span>
	{/if}
	<!-- The title owns its column. A chip beside it took a third of the width
		     and clamped two-line titles. -->
	<span class={cn("flex min-w-0 flex-1 flex-col", density === "default" && "gap-1")}>
		<span
			class={cn(
				"text-sm font-medium leading-snug",
				titleLines === 2 ? "line-clamp-2 [overflow-wrap:anywhere]" : "truncate",
			)}
			{title}
		>
			{title}
		</span>
		<!-- The state rides the preview, not the facts. Facts are `shrink-0`, so
			     at 280px the chip got pushed off the row. Prose can give up width. -->
		{#if preview || trailing}
			<span class="flex min-w-0 items-center text-xs text-muted-foreground">
				{#if preview}
					<span class="truncate" title={preview}>{preview}</span>
				{/if}
				{#if trailing}
					<span class="ml-auto flex shrink-0 items-center gap-1.5 pl-2">
						{@render trailing()}
					</span>
				{/if}
			</span>
		{/if}
		{#if facts.length > 0 || metaTrail}
			<span class="flex min-w-0 items-center text-xs text-muted-foreground">
				{#each facts as fact, i (i)}
					{#if i > 0}
						<span aria-hidden="true" class="mx-1.5 shrink-0 opacity-40">&middot;</span>
					{/if}
					{const flexible = $derived(
						facts.length > 1 && i === (metaTruncate === "last" ? facts.length - 1 : 0),
					)}
					<span class={flexible ? "truncate" : "shrink-0"} title={flexible ? fact : undefined}>
						{fact}
					</span>
				{/each}
				{#if metaTrail}
					<span class="ml-1.5 flex shrink-0 items-center gap-1">{@render metaTrail()}</span>
				{/if}
			</span>
		{/if}
	</span>
{/snippet}

<!-- Rows part by space, and only the open one is a card (DESIGN.md, List rows). p-px holds that
     card's 1px shadow edge inside the row, so no scroller cuts it and `revealInScroller`
     brings the whole edge into view. -->
<div
	bind:this={row}
	class={cn(
		// `hover-row`: a caller's `row-action` (CopyHandoff) reveals on it. DESIGN.md Patterns.
		"group group/row hover-row relative p-px",
		className,
	)}
>
	{#if href}
		<a {href} class={rowClass} onclick={select} aria-current={selected ? "page" : undefined}>
			{@render content()}
		</a>
	{:else}
		<button
			type="button"
			class={rowClass}
			onclick={select}
			aria-current={selected ? "page" : undefined}
		>
			{@render content()}
		</button>
	{/if}
	{#if actions}
		<!-- WHY visible on a coarse pointer: there is no hover on a touchscreen, so
		     the row's actions would be unreachable there. -->
		<div
			class="absolute right-2 top-2 hidden items-center gap-1 rounded-lg bg-card shadow-btn group-hover:flex group-focus-within:flex any-pointer-coarse:flex"
		>
			{@render actions()}
		</div>
	{/if}
</div>
