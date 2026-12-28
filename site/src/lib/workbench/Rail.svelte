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
	import { revealInScroller } from "@heyramzi/ui/lib/reveal-in-scroller.js";
	import { TONE_TEXT } from "@heyramzi/ui/lib/tone.js";
	import * as Sidebar from "@heyramzi/ui/shadcn/sidebar";
	import { StatusIcon } from "@heyramzi/ui/status";
	import { ORIGIN_LABEL, ORIGINS } from "#lib/origin.js";
	import Brand from "#lib/workbench/Brand.svelte";
	import CopyNotes from "#lib/workbench/CopyNotes.svelte";
	import {
		HALVES,
		isUnused,
		items,
		LAYER_MEANS,
		LAYER_TITLE,
		librariesOf,
		originFor,
		plural,
		reviewUrl,
		SEVERITY,
		states,
		titleOf,
		worstOf,
	} from "#lib/workbench/kit.js";
	import type { Queue } from "#lib/workbench/queue.svelte.js";
	import { LAYERS, type AtlasItem } from "#lib/workbench/types.js";
	import type { Verdicts } from "#lib/workbench/verdicts.svelte.js";

	let {
		verdicts,
		queue,
		current,
		judged,
	}: {
		verdicts: Verdicts;
		queue: Queue;
		current: string | undefined;
		/** The component judged last, whose mark draws in. */
		judged: string | undefined;
	} = $props();

	const sidebar = Sidebar.useSidebar();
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
	const reveal = (row: HTMLElement) => revealInScroller(row, "center");
	function reset() {
		if (queue.query) queue.query = "";
		else {
			queue.filter = "all";
			queue.widen();
		}
	}
</script>

{#snippet list(parts: AtlasItem[])}
	<Sidebar.Menu>
		{#each parts as item (item.slug)}
			{const active = $derived(item.slug === current)}
			{const state = $derived(verdicts.stateOf(item))}
			{const breaks = item.findings.length}
			{const worst = worstOf(item.findings)}
			<Sidebar.MenuItem>
				<Sidebar.MenuButton isActive={active}>
					{#snippet child({ props })}
						<a
							{...props}
							href={reviewUrl(item.slug)}
							aria-current={active ? "page" : undefined}
							title={titleOf(item.slug)}
							onclick={() => sidebar.setOpenMobile(false)}
							{@attach active && reveal}
						>
							<StatusIcon statuses={states} status={state} animate={item.slug === judged} />
							<span>
								{titleOf(item.slug)}<span class="sr-only">
									, {states.label(state)}{breaks ? `, ${plural(breaks, "break")}` : ""}
								</span>
							</span>
						</a>
					{/snippet}
				</Sidebar.MenuButton>
				{#if worst}
					<Sidebar.MenuBadge aria-hidden="true" class={TONE_TEXT[SEVERITY[worst].tone]}>
						{breaks}
					</Sidebar.MenuBadge>
				{/if}
			</Sidebar.MenuItem>
		{/each}
	</Sidebar.Menu>
{/snippet}

<Sidebar.Root variant="inset">
	<Sidebar.Header>
		<Brand />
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
	</Sidebar.Header>
	<Sidebar.Content class="mask-y-from-[calc(100%-0.75rem)] py-2">
		<nav aria-label="Components" data-sveltekit-reset="false">
			{#each groups as { layer, own } (layer)}
				<Sidebar.Group class="not-first:mt-3">
					<Sidebar.GroupLabel class="gap-1.5 tabular-nums">
						{#snippet child({ props })}
							<h2 {...props}>
								<SectionLabel>{LAYER_TITLE[layer]}</SectionLabel>
								{own.length}
								<span class="ml-auto truncate font-normal">{LAYER_MEANS[layer]}</span>
							</h2>
						{/snippet}
					</Sidebar.GroupLabel>
					{#each HALVES as { key, title, holds } (key)}
						{const half = $derived(own.filter(holds))}
						{#if half.length}
							<h3 class="flex items-center gap-2 px-2 py-1 text-2xs tabular-nums">
								{title}
								{half.length}
								<Sidebar.Separator class="mx-0 flex-1" />
							</h3>
							{const libraries = $derived(key === "ours" ? librariesOf(half) : [])}
							{#if libraries.length > 1}
								{#each libraries as { title: library, parts } (library)}
									<Sidebar.GroupLabel class="gap-1.5 tabular-nums">
										{#snippet child({ props })}
											<h4 {...props}>
												{library}
												<span class="font-normal">{parts.length}</span>
											</h4>
										{/snippet}
									</Sidebar.GroupLabel>
									{@render list(parts)}
								{/each}
							{:else}
								{@render list(half)}
							{/if}
						{/if}
					{/each}
				</Sidebar.Group>
			{:else}
				<EmptyState size="sm" {...empty} onAction={reset} />
			{/each}
		</nav>
	</Sidebar.Content>
	<Sidebar.Footer><CopyNotes {verdicts} /></Sidebar.Footer>
</Sidebar.Root>
