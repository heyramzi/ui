<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import type { Snippet } from "svelte";
	import { FileText, MagnifyingGlass, Sparkle, User } from "phosphor-svelte";
	import DocPage from "#src/components/docs/doc-page.svelte";
	import type { DocHeading } from "#src/components/docs/scroll-spy.svelte.js";
	import EmptyState from "#src/components/list-page/empty-state.svelte";
	import MasterDetail from "#src/components/list-page/master-detail.svelte";
	import { queueRailClass, queueRailWidth } from "#src/components/list-page/queue-rail.js";
	import RailBody from "#src/components/list-page/rail-body.svelte";
	import RailHead from "#src/components/list-page/rail-head.svelte";
	import RailRow from "#src/components/list-page/rail-row.svelte";
	import SectionLabel from "#src/components/section-header/section-label.svelte";
	import ToolbarSearch from "#src/components/toolbar/toolbar-search.svelte";
	import { workLooks } from "#src/components/work-parts/looks.js";
	import PropertyRow from "#src/components/work-parts/property-row.svelte";
	import { cn } from "#src/lib/utils.js";
	import { Button } from "#src/ui/button/index.js";
	import { groupLibrary, searchLibrary } from "#src/work/library/library-logic.js";
	import {
		DEFAULT_LIBRARY_LABELS,
		type LibraryGroup,
		type LibraryTask,
		type TaskLibraryLabels,
	} from "#src/work/library/library-types.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		tasks: LibraryTask[];
		/** In the order the list shows them. An empty group isn't drawn. */
		groups: LibraryGroup[];
		/** The open task, read off the page's URL. */
		selectedId?: string | null;
		/** Each task's own URL. */
		hrefFor: (task: LibraryTask) => string;
		/** The library's URL with nothing open, for the way back on a phone. */
		listHref?: string;
		/** The open task's SOP. `DocumentBody` sets rendered markdown. */
		document?: Snippet<[LibraryTask]>;
		/** The SOP's h2s, anchored by id. Under two, there's no contents list. */
		headings?: DocHeading[];
		/** Above the list and the document. A phone hides it while a task is open. */
		toolbar?: Snippet;
		/** Beside the task's name, or under "No SOP yet" while the task has none. */
		detailActions?: Snippet<[LibraryTask]>;
		labels?: Partial<TaskLibraryLabels>;
		class?: string;
	}

	// =========================
	// PROPS
	// =========================
	let {
		tasks,
		groups,
		selectedId = null,
		hrefFor,
		listHref,
		document: sop,
		headings = [],
		toolbar,
		detailActions,
		labels,
		class: className,
	}: Props = $props();

	// =========================
	// STATE
	// =========================
	const uid = $props.id();
	let query = $state("");

	// =========================
	// DERIVED
	// =========================
	let text = $derived({ ...DEFAULT_LIBRARY_LABELS, ...labels });
	let search = $derived(query.trim());
	let hits = $derived(searchLibrary(tasks, search));
	let sections = $derived(groupLibrary(hits, groups));
	let open = $derived(tasks.find((task) => task.id === selectedId));
	// The URL picks the pane. A phone's back button may still move it when there's no `listHref`.
	let pane = $derived<"rail" | "detail">(open ? "detail" : "rail");
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
{#snippet strip()}
	<div class={cn("shrink-0", pane === "detail" && "max-lg:hidden")}>
		{@render toolbar?.()}
	</div>
{/snippet}

{#snippet noSop()}
	<span>{text.noSop}</span>
{/snippet}

<div class={cn("h-full min-h-0", className)}>
	<MasterDetail
		bind:pane
		banner={toolbar && strip}
		pad={false}
		railWidth={queueRailWidth}
		railClass={queueRailClass}
		detailClass="flex flex-col"
		backLabel={text.back}
		backHref={listHref}
	>
		{#snippet rail()}
			<RailHead>
				<ToolbarSearch
					bind:value={query}
					label={text.search}
					placeholder={text.searchPlaceholder}
				/>
				<p class="sr-only" role="status">{search ? text.results(hits.length) : ""}</p>
			</RailHead>
			<RailBody>
				{#if tasks.length === 0}
					<EmptyState size="sm" title={text.empty} />
				{:else if hits.length === 0}
					<EmptyState size="sm" icon={MagnifyingGlass} title={text.noMatch(search)}>
						{#snippet actions()}
							<Button size="sm" variant="outline" onclick={() => (query = "")}>
								{text.clearSearch}
							</Button>
						{/snippet}
					</EmptyState>
				{:else}
					<nav aria-label={text.list} class="flex flex-col gap-2">
						{#each sections as { group, hits: rows }, index (group.id)}
							{const headId = $derived(`${uid}-group-${index}`)}
							<div>
								<!-- No heading: the open SOP owns the page's outline. -->
								<div id={headId} class="flex min-h-7 items-center px-3.25">
									<SectionLabel>{group.label}</SectionLabel>
								</div>
								<ul aria-labelledby={headId}>
									{#each rows as { task, step } (task.id)}
										<li>
											<RailRow
												density="compact"
												href={hrefFor(task)}
												selected={task.id === open?.id}
												title={task.title}
												preview={task.owner || text.noOwner}
												meta={[step && text.matchedStep(step)]}
												trailing={task.hasSop ? undefined : noSop}
											/>
										</li>
									{/each}
								</ul>
							</div>
						{/each}
					</nav>
				{/if}
			</RailBody>
		{/snippet}

		{#snippet detail()}
			{#if open}
				{const task = $derived(open)}
				{#snippet actions()}
					{@render detailActions?.(task)}
				{/snippet}
				{#snippet facts()}
					{#if task.hasSop}
						<PropertyRow label={text.forPeople} icon={User}>
							<span class="text-sm">{text.sop}</span>
						</PropertyRow>
					{/if}
					{#if task.skill}
						<PropertyRow label={text.forAgents} icon={Sparkle}>
							<code
								class={cn("min-w-0 px-1.5 py-0.5 font-mono text-xs break-words", workLooks.inset)}
							>
								{task.skill}
							</code>
						</PropertyRow>
					{/if}
				{/snippet}

				<DocPage
					title={task.title}
					byline={task.owner || text.noOwner}
					summary={task.lead}
					facts={task.hasSop || task.skill ? facts : undefined}
					actions={task.hasSop && detailActions ? actions : undefined}
					headings={task.hasSop ? headings : []}
					contentsLabel={text.contents}
					resetKey={task.id}
					measure="narrow"
				>
					{#key task.id}
						<div class="t-enter">
							{#if task.hasSop}
								{@render sop?.(task)}
							{:else}
								<EmptyState
									size="sm"
									icon={FileText}
									title={text.noSop}
									description={text.noSopHint}
									actions={detailActions ? actions : undefined}
								/>
							{/if}
						</div>
					{/key}
				</DocPage>
			{:else if tasks.length > 0}
				<EmptyState size="sm" title={text.pick} />
			{/if}
		{/snippet}
	</MasterDetail>
</div>
