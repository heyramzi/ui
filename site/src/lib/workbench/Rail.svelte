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
	import {
		aboutOf,
		componentUrl,
		GROUPINGS,
		isUnused,
		itemBySlug,
		items,
		originFor,
		relationsOf,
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

	/** The part whose tree held the link that led here, if one did. */
	let from = $state<string>();
	/** The same for each part he's opened, so Back lights the row he left. */
	const cameFrom = new Map<string, string | undefined>();
	/** Whether the last page came from a click in this list. */
	let clicked = false;
	onNavigate((navigation) => {
		const slug = navigation.to?.url.searchParams.get("c") ?? "";
		const target = navigation.type === "link" ? navigation.event.target : null;
		const link = target instanceof Element ? target.closest<HTMLElement>("a[data-from]") : null;
		clicked = link !== null;
		from = navigation.type === "popstate" ? cameFrom.get(slug) : link?.dataset.from || undefined;
		cameFrom.set(slug, from);
	});
	/** The tree that shows the part on screen as its lit row. Folded away, the part's own row lights. */
	const tree = $derived.by(() => {
		const parent = from ? itemBySlug(from) : undefined;
		if (!parent || !queue.isOpen(parent.slug) || !queue.isShown(parent)) return;
		return queue.groups.some((group) => group.parts.includes(parent)) ? parent.slug : undefined;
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
			if (arrived && !tree && !searching) queue.show(item);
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

{#snippet relations(item: AtlasItem)}
	<Sidebar.MenuSub id="tree-{item.slug}" class="mr-0 gap-2 pr-0 pb-2">
		<li class="-translate-x-px px-2 pt-1 text-xs text-pretty text-muted-foreground">
			{aboutOf(item.slug)}
		</li>
		{#each relationsOf(item) as { title, levels } (title)}
			<Sidebar.MenuSubItem>
				<h3 class="flex h-7 -translate-x-px items-center px-2 text-xs font-medium">{title}</h3>
				{#each levels as level (level.layer)}
					<h4
						class="flex h-6 -translate-x-px items-center gap-1.5 px-2 text-2xs text-muted-foreground tabular-nums not-first-of-type:mt-1.5"
					>
						{level.title}
						<span>{level.parts.length}</span>
					</h4>
					<ul>
						{#each level.parts as { slug } (slug)}
							{const active = $derived(slug === current && tree === item.slug)}
							<Sidebar.MenuSubItem>
								<Sidebar.MenuSubButton
									size="sm"
									href={componentUrl(slug)}
									isActive={active}
									data-from={item.slug}
									onclick={() => sidebar.setOpenMobile(false)}
								>
									<span>{titleOf(slug)}</span>
								</Sidebar.MenuSubButton>
							</Sidebar.MenuSubItem>
						{/each}
					</ul>
				{/each}
			</Sidebar.MenuSubItem>
		{/each}
	</Sidebar.MenuSub>
{/snippet}

{#snippet row(item: AtlasItem)}
	{const active = $derived(item.slug === current && !tree)}
	{const state = $derived(stateOf(item))}
	{const open = $derived(queue.isOpen(item.slug))}
	<Sidebar.MenuItem>
		<Sidebar.MenuButton isActive={active}>
			{#snippet child({ props })}
				<a
					{...props}
					href={componentUrl(item.slug)}
					aria-current={active ? "page" : undefined}
					title="{titleOf(item.slug)}: {STATE_HINT[state]}"
					data-from=""
					onclick={() => sidebar.setOpenMobile(false)}
				>
					<StatusIcon statuses={states} status={state} animate={false} />
					<span>
						{titleOf(item.slug)}<span class="sr-only">, {states.label(state)}</span>
					</span>
				</a>
			{/snippet}
		</Sidebar.MenuButton>
		{#if item.uses.length || item.usedBy.length}
			<!-- The kit's box is 20px. This one is 24px on the same middle, and 44px answer a finger. -->
			<Sidebar.MenuAction
				class="right-0.5 w-6 peer-data-[size=default]/menu-button:top-1 any-pointer-coarse:peer-data-[size=default]/menu-button:top-2.5 any-pointer-coarse:after:-inset-2.5"
				aria-expanded={open}
				aria-controls={open ? `tree-${item.slug}` : undefined}
				aria-label="What {titleOf(item.slug)} is built from and used by"
				onclick={() => queue.toggle(item.slug)}
			>
				{@render caret(open)}
			</Sidebar.MenuAction>
			{#if open}{@render relations(item)}{/if}
		{/if}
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
