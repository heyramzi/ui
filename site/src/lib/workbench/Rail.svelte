<script lang="ts">
	import { CheckCircle, Flag, MagnifyingGlass } from "phosphor-svelte";
	import {
		EmptyState,
		FilterItem,
		FilterPopover,
		filterSectionClass,
		ToolbarSearch,
	} from "@heyramzi/ui/components/list-page";
	import { SectionLabel } from "@heyramzi/ui/components/section-header";
	import { SegmentedFilter } from "@heyramzi/ui/components/segmented";
	import { ORIGIN_LABEL, ORIGINS } from "#lib/origin.js";
	import Brand from "#lib/workbench/Brand.svelte";
	import CopyNotes from "#lib/workbench/CopyNotes.svelte";
	import ItemLink from "#lib/workbench/ItemLink.svelte";
	import {
		HALVES,
		isUnused,
		items,
		LAYER_MEANS,
		LAYER_TITLE,
		librariesOf,
		originFor,
	} from "#lib/workbench/kit.js";
	import type { Queue } from "#lib/workbench/queue.svelte.js";
	import { LAYERS, type AtlasItem } from "#lib/workbench/types.js";
	import type { Verdicts } from "#lib/workbench/verdicts.svelte.js";

	let {
		verdicts,
		queue,
		current,
		judged,
		onnavigate,
	}: {
		verdicts: Verdicts;
		queue: Queue;
		current: string | undefined;
		/** The component judged last, whose mark draws in. */
		judged: string | undefined;
		onnavigate?: () => void;
	} = $props();

	const groups = $derived(
		LAYERS.map((layer) => ({
			layer,
			own: queue.shown.filter((item) => item.layer === layer),
		})).filter((group) => group.own.length),
	);
	const filters = $derived([
		{ value: "all", label: "All" },
		{ value: "left", label: "To review", count: queue.counts.left },
		{ value: "flagged", label: "Flagged", count: queue.counts.flagged },
	] as const);
	const PICK = { ...ORIGIN_LABEL, all: "All", shadcn: "shadcn, as shipped" };
	const origins = (["all", ...ORIGINS] as const).map((value) => ({
		value,
		label: PICK[value],
		count: items.filter((item) => value === "all" || originFor(item).origin === value).length,
	}));
	const unused = items.filter(isUnused).length;
	const empty = $derived(
		queue.query
			? { icon: MagnifyingGlass, title: "No match", actionLabel: "Clear the search" }
			: queue.filter === "flagged"
				? { icon: Flag, title: "Nothing flagged", actionLabel: "Show all" }
				: { icon: CheckCircle, title: "All reviewed", actionLabel: "Show all" },
	);
	function reset() {
		if (queue.query) queue.query = "";
		else {
			queue.filter = "all";
			queue.widen();
		}
	}
</script>

{#snippet list(parts: AtlasItem[])}
	<ul>
		{#each parts as item (item.slug)}
			<li>
				<ItemLink
					{item}
					state={verdicts.stateOf(item)}
					current={item.slug === current}
					animate={item.slug === judged}
					{onnavigate}
				/>
			</li>
		{/each}
	</ul>
{/snippet}

<div class="flex h-full min-h-0 flex-col">
	<Brand />
	<div class="space-y-2 px-3 pb-2">
		<div class="flex items-center gap-2">
			<ToolbarSearch
				bind:value={queue.query}
				placeholder="Search"
				label="Find a component"
				class="min-w-0 flex-1"
			/>
			<FilterPopover label="Filter" count={queue.narrowed} onClear={queue.widen} align="end">
				<p class={filterSectionClass()}>Origin</p>
				{#each origins as { value, label, count } (value)}
					<FilterItem
						variant="radio"
						checked={queue.origin === value}
						onclick={() => (queue.origin = value)}
					>
						<span class="flex-1">{label}</span>
						<span class="text-xs text-muted-foreground tabular-nums">{count}</span>
					</FilterItem>
				{/each}
				<p class={filterSectionClass()}>Usage</p>
				<FilterItem checked={queue.unused} onclick={() => (queue.unused = !queue.unused)}>
					<span class="flex-1">Unused</span>
					<span class="text-xs text-muted-foreground tabular-nums">{unused}</span>
				</FilterItem>
			</FilterPopover>
		</div>
		<SegmentedFilter options={filters} bind:value={queue.filter} ariaLabel="Show" />
	</div>
	<!-- `relative` on every scroller here: it holds the absolute `sr-only` labels, which stretch the
	     document past the window when nothing between them and the page is positioned. -->
	<nav
		aria-label="Components"
		class="relative min-h-0 flex-1 overflow-y-auto px-3 py-3 mask-y-from-[calc(100%-0.75rem)] [scrollbar-width:thin]"
	>
		{#each groups as { layer, own } (layer)}
			<section class="not-first:mt-5">
				<h2 class="flex items-baseline gap-1.5 px-2 pb-1 text-xs tabular-nums">
					<SectionLabel>{LAYER_TITLE[layer]}</SectionLabel>
					<span class="text-muted-foreground">{own.length}</span>
					<span class="ml-auto truncate text-muted-foreground">{LAYER_MEANS[layer]}</span>
				</h2>
				{#each HALVES as { key, title, holds } (key)}
					{const half = $derived(own.filter(holds))}
					{#if half.length}
						<h3
							class="flex items-center gap-2 px-2 pt-2 pb-1 text-2xs text-muted-foreground tabular-nums"
						>
							{title}
							<span>{half.length}</span>
							<span class="h-px flex-1 bg-border" aria-hidden="true"></span>
						</h3>
						{const libraries = $derived(key === "ours" ? librariesOf(half) : [])}
						{#if libraries.length > 1}
							{#each libraries as { title: library, parts } (library)}
								<h4 class="px-2 pt-2 pb-0.5 text-xs font-medium tabular-nums">
									{library}
									<span class="font-normal text-muted-foreground">{parts.length}</span>
								</h4>
								{@render list(parts)}
							{/each}
						{:else}
							{@render list(half)}
						{/if}
					{/if}
				{/each}
			</section>
		{:else}
			<EmptyState size="sm" {...empty} onAction={reset} />
		{/each}
	</nav>
	<div class="p-3"><CopyNotes {verdicts} /></div>
</div>
