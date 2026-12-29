<script lang="ts">
	import { onNavigate } from "$app/navigation";
	import { tick, untrack } from "svelte";
	import { CaretRight, Funnel, MagnifyingGlass } from "phosphor-svelte";
	import {
		EmptyState,
		FilterItem,
		FilterPopover,
		filterSectionClass,
		ToolbarSearch,
	} from "@heyramzi/ui/components/list-page";
	import { SegmentedFilter } from "@heyramzi/ui/components/segmented";
	import { SectionLabel } from "@heyramzi/ui/components/section-header";
	import { revealInScroller } from "@heyramzi/ui/lib/reveal-in-scroller.js";
	import * as Sidebar from "@heyramzi/ui/shadcn/sidebar";
	import { StatusIcon } from "@heyramzi/ui/status";
	import { ORIGIN_LABEL, ORIGINS } from "#lib/origin.js";
	import Brand from "#lib/workbench/Brand.svelte";
	import LayerIcon from "#lib/workbench/LayerIcon.svelte";
	import {
		componentUrl,
		GROUPINGS,
		isUnused,
		itemBySlug,
		items,
		originFor,
		STATE_HINT,
		stateOf,
		states,
		titleOf,
		type Group,
	} from "#lib/workbench/kit.js";
	import type { Queue } from "#lib/workbench/queue.svelte.js";
	import type { AtlasItem } from "#lib/workbench/types.js";
	import Versions from "#lib/workbench/Versions.svelte";

	let {
		queue,
		current,
	}: {
		queue: Queue;
		/** The component on screen. The map has none. */
		current: string | undefined;
	} = $props();

	const sidebar = Sidebar.useSidebar();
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
			: { icon: Funnel, title: "No match", actionLabel: "Clear the filters" },
	);
	function reset() {
		if (queue.query) queue.query = "";
		else queue.widen();
	}

	// ========================= THE ROW IN USE

	/** Whether the last page came from a click in this list. */
	let clicked = false;
	onNavigate((navigation) => {
		const target = navigation.type === "link" ? navigation.event.target : null;
		clicked = target instanceof Element && target.closest("a[data-row]") !== null;
	});

	// A reload brings back the list as it was left, so it opens no group.
	const [load] = performance.getEntriesByType("navigation");
	const reloaded = load instanceof PerformanceNavigationTiming && load.type === "reload";
	let last = untrack(() => (reloaded ? current : undefined));

	/**
	 * Shows the lit row when J, K, Back or a link leads to it, a search ends, the grouping changes or
	 * the phone's list opens. A row clicked here is in view already.
	 */
	function follow(list: HTMLElement) {
		const item = current ? itemBySlug(current) : undefined;
		const { searching } = queue;
		void queue.by;
		const arrived = current !== last;
		last = current;
		if (!item || (arrived ? clicked : searching)) return;
		untrack(async () => {
			if (arrived && !searching) queue.show(item);
			await tick();
			const lit = list.querySelector<HTMLElement>('[aria-current="page"]');
			if (lit) revealInScroller(lit, "center");
		});
	}
</script>

{#snippet caret(open: boolean)}
	<CaretRight
		aria-hidden="true"
		class={[
			"size-3.5! text-muted-foreground transition-transform duration-fast ease-smooth-out motion-reduce:transition-none",
			open && "rotate-90",
		]}
	/>
{/snippet}

{#snippet row(item: AtlasItem)}
	{const active = $derived(item.slug === current)}
	{const state = $derived(stateOf(item))}
	<Sidebar.MenuItem>
		<Sidebar.MenuButton isActive={active}>
			{#snippet child({ props })}
				<a
					{...props}
					href={componentUrl(item.slug)}
					aria-current={active ? "page" : undefined}
					title="{titleOf(item.slug)}: {STATE_HINT[state]}"
					data-row
					onclick={() => sidebar.setOpenMobile(false)}
				>
					<StatusIcon statuses={states} status={state} animate={false} />
					<span>
						{titleOf(item.slug)}<span class="sr-only">, {states.label(state)}</span>
					</span>
					<!-- Grouped by level, the heading above says it for every row. -->
					{#if queue.by !== "level"}
						<span class="ml-auto flex"><LayerIcon layer={item.layer} label /></span>
					{/if}
				</a>
			{/snippet}
		</Sidebar.MenuButton>
	</Sidebar.MenuItem>
{/snippet}

{#snippet section({ key, title, parts }: Group)}
	{const open = $derived(queue.isDrawn(key))}
	<Sidebar.Group class="not-first:mt-2 not-first:pt-0">
		<Sidebar.GroupLabel>
			{#snippet child({ props })}
				<h2>
					<!-- A search draws every group, so there's nothing to fold until it's cleared. -->
					<button
						type="button"
						{...props}
						class={[
							props.class,
							"w-full gap-1.5 pr-1.75 tabular-nums enabled:hover:bg-sidebar-accent any-pointer-coarse:h-11",
						]}
						aria-expanded={open}
						disabled={queue.searching}
						onclick={() => queue.toggleGroup(key)}
					>
						{#if queue.by === "level"}<LayerIcon layer={parts[0].layer} />{/if}
						<SectionLabel>{title}</SectionLabel>
						<span class="mr-auto font-normal">{parts.length}</span>
						{#if !queue.searching}{@render caret(open)}{/if}
					</button>
				</h2>
			{/snippet}
		</Sidebar.GroupLabel>
		{#if open}
			<Sidebar.Menu>
				{#each parts as item (item.slug)}{@render row(item)}{/each}
			</Sidebar.Menu>
		{/if}
	</Sidebar.Group>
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
		<SegmentedFilter options={GROUPINGS} bind:value={queue.by} ariaLabel="Group by" block />
	</Sidebar.Header>
	<Sidebar.Content class="mask-y-from-[calc(100%-0.75rem)] py-2">
		<nav aria-label="Components" data-sveltekit-reset="false" {@attach follow}>
			{#each queue.groups as group (group.key)}
				{@render section(group)}
			{:else}
				<EmptyState size="sm" {...empty} onAction={reset} />
			{/each}
		</nav>
	</Sidebar.Content>
	<Sidebar.Footer><Versions /></Sidebar.Footer>
</Sidebar.Root>
