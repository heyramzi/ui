<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import type { Snippet } from "svelte";
	import { DropdownMenu } from "bits-ui";
	import { CaretLeft, CaretRight } from "phosphor-svelte";
	import FilterItem from "#src/components/list-page/filter-item.svelte";
	import FilterPopover from "#src/components/list-page/filter-popover.svelte";
	import { filterRowClass, filterSectionClass } from "#src/components/list-page/filter-section.js";
	import type { FilterFacet, FilterFacetOption } from "#src/components/list-page/types.js";
	import { focusAfterRender } from "#src/lib/focus.js";
	import { cn } from "#src/lib/utils.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		/** The button's word. */
		label: string;
		/** What the list can be filtered by. One with no options is left out. */
		facets: readonly FilterFacet[];
		/** Draws what an icon can't ahead of an option: a flag, a status. */
		mark?: Snippet<[option: FilterFacetOption, facet: FilterFacet]>;
		/** Shows a clear button under the rows while a filter is on. */
		onClear?: () => void;
		clearLabel?: string;
		/** Read out before the facet's name on the row that goes back. */
		backLabel?: string;
		width?: `w-${string}`;
		open?: boolean;
	}

	// =========================
	// PROPS
	// =========================
	let {
		label,
		facets,
		mark,
		onClear,
		clearLabel,
		backLabel = "Back from",
		width = "w-60",
		open = $bindable(false),
	}: Props = $props();

	// =========================
	// STATE
	// =========================
	let panes = $state<HTMLElement>();
	let facetId = $state<string | null>(null);
	// Which way the last step went. Null on opening, so the menu's own entrance plays alone.
	let step = $state<"in" | "back" | null>(null);

	// =========================
	// DERIVED
	// =========================
	let shown = $derived(facets.filter((one) => one.options.length > 0));
	// One facet has no list to pick it from.
	let only = $derived(shown.length === 1);
	// A const, so the handlers below keep the check that it's there.
	const facet = $derived(only ? shown[0] : shown.find((one) => one.id === facetId));
	let count = $derived(shown.reduce((sum, one) => sum + one.selected.length, 0));

	// =========================
	// FUNCTIONS
	// =========================
	const summaryOf = (one: FilterFacet) =>
		one.options
			.filter((option) => one.selected.includes(option.value))
			.map((option) => option.label)
			.join(", ");

	// The row that had focus leaves with its pane. A keyboard lands on the row it wants next, and a
	// pointer on the menu, so no row lights up away from the cursor.
	function go(next: string | null) {
		const menu = panes?.closest<HTMLElement>('[role="menu"]');
		const byKey = document.activeElement?.matches(":focus-visible");
		const row = next ? '[aria-checked="true"]' : `[data-facet="${CSS.escape(facetId ?? "")}"]`;
		if (menu) menu.scrollTop = 0;
		facetId = next;
		step = next ? "in" : "back";
		void focusAfterRender(panes, ...(byKey ? [row, '[role="menuitemcheckbox"]'] : []), menu);
	}

	// The menu leaves the page once it has closed, so the next opening starts at the list.
	const startOver = () => () => {
		facetId = null;
		step = null;
	};

	const PANE =
		"flex flex-col gap-0.5 transition-[opacity,translate] duration-quick ease-smooth-out motion-reduce:starting:translate-x-0";
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<FilterPopover
	{label}
	{count}
	{onClear}
	{clearLabel}
	{width}
	bind:open
	contentClass="max-h-80 overflow-y-auto"
>
	<div bind:this={panes} {@attach startOver}>
		{#if facet}
			<DropdownMenu.Group
				aria-label={facet.label}
				class={cn(
					PANE,
					step === "in" && "starting:translate-x-(--distance-base) starting:opacity-0",
				)}
				onkeydown={(event) => {
					if (event.key === "ArrowLeft" && !only) go(null);
				}}
			>
				{#if only}
					<p class={filterSectionClass()}>{facet.label}</p>
				{:else}
					<DropdownMenu.Item
						closeOnSelect={false}
						onSelect={() => go(null)}
						class={cn(filterRowClass, "text-xs font-medium text-muted-foreground")}
					>
						<CaretLeft aria-hidden="true" class="size-3.5 shrink-0" />
						<span class="sr-only">{backLabel}</span>
						<span class="truncate">{facet.label}</span>
					</DropdownMenu.Item>
				{/if}
				{#each facet.options as option (option.value)}
					<FilterItem
						variant={facet.variant}
						checked={facet.selected.includes(option.value)}
						onclick={() => facet.onToggle(option.value)}
					>
						{#if option.icon}
							<option.icon aria-hidden="true" class="size-4 shrink-0 text-muted-foreground" />
						{:else}
							{@render mark?.(option, facet)}
						{/if}
						<span class="truncate" title={option.label}>{option.label}</span>
					</FilterItem>
				{/each}
			</DropdownMenu.Group>
		{:else}
			<DropdownMenu.Group
				aria-label={label}
				class={cn(
					PANE,
					step === "back" && "starting:-translate-x-(--distance-base) starting:opacity-0",
				)}
			>
				{#each shown as one (one.id)}
					<DropdownMenu.Item
						closeOnSelect={false}
						onSelect={() => go(one.id)}
						onkeydown={(event) => {
							if (event.key === "ArrowRight") go(one.id);
						}}
						data-facet={one.id}
						class={filterRowClass}
					>
						<span class="shrink-0">{one.label}</span>
						<span class="ml-auto min-w-0 truncate text-xs text-brand dark:text-brand-light">
							{summaryOf(one)}
						</span>
						<CaretRight aria-hidden="true" class="size-3.5 shrink-0 text-muted-foreground" />
					</DropdownMenu.Item>
				{/each}
			</DropdownMenu.Group>
		{/if}
	</div>
</FilterPopover>
