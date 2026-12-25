<script lang="ts">
	import { CheckCircle, Flag, MagnifyingGlass } from "phosphor-svelte";
	import { EmptyState, ToolbarSearch } from "@heyramzi/ui/components/list-page";
	import { SectionLabel } from "@heyramzi/ui/components/section-header";
	import { SegmentedFilter } from "@heyramzi/ui/components/segmented";
	import Brand from "#lib/workbench/Brand.svelte";
	import CopyNotes from "#lib/workbench/CopyNotes.svelte";
	import ItemLink from "#lib/workbench/ItemLink.svelte";
	import { items, LAYER_TITLE } from "#lib/workbench/kit.js";
	import type { Queue } from "#lib/workbench/queue.svelte.js";
	import { LAYERS } from "#lib/workbench/types.js";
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
		{ value: "left", label: "To review", count: queue.left.length },
		{ value: "flagged", label: "Flagged", count: queue.flagged.length },
	] as const);
	const empty = $derived(
		queue.query
			? { icon: MagnifyingGlass, title: "No match", actionLabel: "Clear the search" }
			: queue.filter === "flagged"
				? { icon: Flag, title: "Nothing flagged", actionLabel: "Show all" }
				: { icon: CheckCircle, title: `All ${items.length} reviewed`, actionLabel: "Show all" },
	);
	function reset() {
		if (queue.query) queue.query = "";
		else queue.filter = "all";
	}
</script>

<div class="flex h-full min-h-0 flex-col">
	<Brand />
	<div class="space-y-2 px-3 pb-2">
		<ToolbarSearch
			bind:value={queue.query}
			placeholder="Find a component"
			label="Find a component"
		/>
		<SegmentedFilter options={filters} bind:value={queue.filter} ariaLabel="Show" />
	</div>
	<nav
		aria-label="Components"
		class="min-h-0 flex-1 overflow-y-auto px-3 py-3 mask-y-from-[calc(100%-0.75rem)] [scrollbar-width:thin]"
	>
		{#each groups as { layer, own } (layer)}
			<section class="not-first:mt-5">
				<h2 class="flex items-baseline gap-1.5 px-2 pb-1 text-xs tabular-nums">
					<SectionLabel>{LAYER_TITLE[layer]}</SectionLabel>
					<span class="text-muted-foreground">{own.length}</span>
				</h2>
				<ul>
					{#each own as item (item.slug)}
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
			</section>
		{:else}
			<EmptyState size="sm" {...empty} onAction={reset} />
		{/each}
	</nav>
	<div class="p-3"><CopyNotes {verdicts} /></div>
</div>
