<script lang="ts">
	import { FunnelSimple, MagnifyingGlass } from "phosphor-svelte";
	import {
		EmptyState,
		FilterItem,
		FilterPopover,
		filterSectionClass,
		ToolbarSearch,
	} from "@heyramzi/ui/components/list-page";
	import { SectionLabel } from "@heyramzi/ui/components/section-header";
	import { revealInScroller } from "@heyramzi/ui/lib/reveal-in-scroller.js";
	import { TONE_TEXT } from "@heyramzi/ui/lib/tone.js";
	import { Badge } from "@heyramzi/ui/shadcn/badge";
	import * as Sidebar from "@heyramzi/ui/shadcn/sidebar";
	import { SegmentedFilter } from "@heyramzi/ui/components/segmented";
	import { StatusIcon } from "@heyramzi/ui/status";
	import { libraryOf } from "#lib/credits.js";
	import { ORIGIN_LABEL, ORIGINS } from "#lib/origin.js";
	import Brand from "#lib/workbench/Brand.svelte";
	import CopyNotes from "#lib/workbench/CopyNotes.svelte";
	import {
		isUnused,
		itemBySlug,
		items,
		LAYER_ONE,
		originFor,
		plural,
		reviewUrl,
		SEVERITY,
		STATE_HINT,
		states,
		titleOf,
		worstOf,
	} from "#lib/workbench/kit.js";
	import type { Queue } from "#lib/workbench/queue.svelte.js";
	import type { AtlasItem } from "#lib/workbench/types.js";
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
	const VIEWS = [
		{ value: "job", label: "By job" },
		{ value: "level", label: "By level" },
	] as const;
	/** Rows the open part shows of what uses it, before the rest unfolds. */
	const FEW = 5;
	let whole = $state<string>();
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
			: { icon: FunnelSimple, title: "No match", actionLabel: "Clear the filters" },
	);
	const reveal = (row: HTMLElement) => revealInScroller(row, "center");
	function reset() {
		if (queue.query) queue.query = "";
		else queue.widen();
	}
</script>

{#snippet family(title: string, slugs: string[], more?: () => void)}
	<Sidebar.MenuSubItem>
		<p class="flex h-6 items-center gap-1.5 px-2 text-xs text-muted-foreground tabular-nums">
			{title}
			{slugs.length}
		</p>
	</Sidebar.MenuSubItem>
	{#each more ? slugs.slice(0, FEW) : slugs as slug (slug)}
		{const part = $derived(itemBySlug(slug))}
		{#if part}
			<Sidebar.MenuSubItem>
				<Sidebar.MenuSubButton
					size="sm"
					href={reviewUrl(slug)}
					onclick={() => sidebar.setOpenMobile(false)}
				>
					<span class="flex-1">{titleOf(slug)}</span>
					<span class="text-2xs text-muted-foreground">{LAYER_ONE[part.layer]}</span>
				</Sidebar.MenuSubButton>
			</Sidebar.MenuSubItem>
		{/if}
	{/each}
	{#if more && slugs.length > FEW}
		<Sidebar.MenuSubItem>
			<Sidebar.MenuSubButton size="sm">
				{#snippet child({ props })}
					<button type="button" {...props} class={[props.class, "w-full"]} onclick={more}>
						<span>Show {slugs.length - FEW} more</span>
					</button>
				{/snippet}
			</Sidebar.MenuSubButton>
		</Sidebar.MenuSubItem>
	{/if}
{/snippet}

{#snippet list(parts: AtlasItem[])}
	<Sidebar.Menu>
		{#each parts as item (item.slug)}
			{const active = $derived(item.slug === current)}
			{const state = $derived(verdicts.stateOf(item))}
			{const breaks = $derived(item.findings.length)}
			{const worst = $derived(worstOf(item.findings))}
			{const library = libraryOf(item.slug, originFor(item).docs)}
			<Sidebar.MenuItem>
				<Sidebar.MenuButton isActive={active}>
					{#snippet child({ props })}
						<a
							{...props}
							href={reviewUrl(item.slug)}
							aria-current={active ? "page" : undefined}
							title="{titleOf(item.slug)}: {STATE_HINT[state]}"
							style:padding-right="{(library ? library.label.length * 6 + 20 : 8) +
								(worst ? 20 : 0)}px"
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
				<!-- Beside the row's link, since a link can't hold another one. -->
				<div
					class="pointer-events-none absolute top-0 right-1.5 flex h-8 items-center gap-1.5 any-pointer-coarse:h-11"
				>
					{#if worst}
						<span
							aria-hidden="true"
							class={["text-xs font-medium tabular-nums", TONE_TEXT[SEVERITY[worst].tone]]}
						>
							{breaks}
						</span>
					{/if}
					{#if library}
						<Badge
							variant="outline"
							href={library.href}
							target="_blank"
							rel="noreferrer"
							title={library.hint}
							aria-label="{titleOf(item.slug)} on {library.label}, opens in a new tab"
							class="pointer-events-auto h-4.5 px-1.5 text-2xs font-normal text-muted-foreground hover:text-foreground"
						>
							{library.label}
						</Badge>
					{/if}
				</div>
				{#if active && (item.uses.length || item.usedBy.length)}
					<Sidebar.MenuSub
						class="mr-0 pr-0"
						aria-label="What {titleOf(item.slug)} is made of, and what uses it"
					>
						{#if item.uses.length}{@render family("Built from", item.uses)}{/if}
						{#if item.usedBy.length}
							{@render family(
								"Used by",
								item.usedBy,
								whole === item.slug ? undefined : () => (whole = item.slug),
							)}
						{/if}
					</Sidebar.MenuSub>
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
		<SegmentedFilter options={VIEWS} bind:value={queue.by} ariaLabel="Group the list" />
	</Sidebar.Header>
	<Sidebar.Content class="mask-y-from-[calc(100%-0.75rem)] py-2">
		<nav aria-label="Components" data-sveltekit-reset="false">
			{#each queue.groups as { title, means, parts } (title)}
				<Sidebar.Group class="not-first:mt-3">
					<Sidebar.GroupLabel class="gap-1.5 tabular-nums">
						{#snippet child({ props })}
							<h2 {...props}>
								<SectionLabel>{title}</SectionLabel>
								<span class="font-normal">{parts.length}</span>
								{#if means}<span class="ml-auto truncate font-normal">{means}</span>{/if}
							</h2>
						{/snippet}
					</Sidebar.GroupLabel>
					{@render list(parts)}
				</Sidebar.Group>
			{:else}
				<EmptyState size="sm" {...empty} onAction={reset} />
			{/each}
		</nav>
	</Sidebar.Content>
	<Sidebar.Footer><CopyNotes {verdicts} /></Sidebar.Footer>
</Sidebar.Root>
