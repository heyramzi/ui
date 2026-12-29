<script lang="ts" generics="T">
	/*
	 * The one sortable column head, for TableView and hand-built tables. Every sortable head shows its caret: hover-only makes people hunt.
	 */

	// ========================= IMPORTS
	import type { Snippet } from "svelte";
	import { CaretDown, CaretUp, CaretUpDown } from "phosphor-svelte";
	import { cn } from "#src/lib/utils.js";
	import * as Tooltip from "#src/ui/tooltip/index.js";
	import * as Table from "#src/ui/table/index.js";
	import type { SortDirection, SortState } from "#src/components/data-table/data-table.js";

	// ========================= TYPES
	interface Props {
		key: keyof T & string;
		sort: SortState<T>;
		/** Called on click and on Enter/Space. Choosing the next direction is the caller's. */
		onSort: (key: keyof T & string) => void;
		/** Numbers right-align to their digits, so their caret leads the label. */
		numeric?: boolean;
		/** The long form of an abbreviated head, on hover and on focus. */
		title?: string;
		class?: string;
		style?: string;
		children: Snippet;
	}

	// ========================= PROPS
	let {
		key,
		sort,
		onSort,
		numeric = false,
		title,
		class: className,
		style,
		children,
	}: Props = $props();

	const BUTTON =
		"inline-flex cursor-pointer items-center gap-1 align-top outline-none after:absolute after:inset-0 focus-visible:shadow-none";

	// ========================= DERIVED
	let direction = $derived<SortDirection | null>(sort?.key === key ? sort.direction : null);
	let ariaSort = $derived<"ascending" | "descending" | "none">(
		direction === "asc" ? "ascending" : direction === "desc" ? "descending" : "none",
	);
</script>

<!-- A real button, so a screen reader calls the head a control; aria-sort stays on the th.
     Its ::after covers the cell, so the whole head takes the click. -->
<Table.Head
	scope="col"
	{style}
	class={cn(
		"relative select-none",
		"cursor-pointer transition-colors duration-quick ease-smooth-out hover:bg-foreground/4 motion-reduce:transition-none",
		"has-[button:focus-visible]:shadow-(--ring-focus-inset)",
		numeric && "text-right",
		className,
	)}
	aria-sort={ariaSort}
>
	<!-- Pinned to the line's top, not its baseline: a leading caret gave the span the icon's foot
	     as its baseline and lifted a numeric label 1.5px above the plain heads beside it. -->
	{#if title}
		<Tooltip.Root>
			<Tooltip.Trigger class={BUTTON} onclick={() => onSort(key)}>
				{@render label()}
			</Tooltip.Trigger>
			<Tooltip.Content>{title}</Tooltip.Content>
		</Tooltip.Root>
	{:else}
		<button type="button" class={BUTTON} onclick={() => onSort(key)}>{@render label()}</button>
	{/if}
</Table.Head>

{#snippet label()}
	{#if numeric}
		{@render caret()}{@render children()}
	{:else}
		{@render children()}{@render caret()}
	{/if}
{/snippet}

{#snippet caret()}
	{#if direction === "asc"}
		<CaretUp class="size-3.5 shrink-0 text-foreground" weight="bold" aria-hidden="true" />
	{:else if direction === "desc"}
		<CaretDown class="size-3.5 shrink-0 text-foreground" weight="bold" aria-hidden="true" />
	{:else}
		<CaretUpDown class="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
	{/if}
{/snippet}
