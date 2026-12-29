<script lang="ts">
	import { rowIn, rowOut } from "#src/animations/list-row.js";
	import { cn } from "#src/lib/utils.js";
	import { TONE_TEXT } from "#src/lib/tone.js";
	import { Button } from "#src/ui/button/index.js";
	import * as Collapsible from "#src/ui/collapsible/index.js";
	import { Progress } from "#src/ui/progress/index.js";
	import { workloadLooks } from "#src/components/work-parts/looks.js";
	import { getWorkload } from "#src/work/workload/context.js";
	import WorkloadItem from "#src/work/workload/workload-item.svelte";
	import type { WorkloadCell, WorkloadEntry } from "#src/work/workload/types.js";

	interface Props {
		cell: WorkloadCell;
		/** "Mon 19", read beside the tasks on a phone, where no head names the column. */
		short: string;
		/** "Priya Shah, Monday, October 19". */
		name: string;
		today: boolean;
		/** A task is held over this day. */
		over: boolean;
		ondragover: (event: DragEvent) => void;
		ondragleave: (event: DragEvent) => void;
		ondrop: (event: DragEvent) => void;
	}

	let { cell, short, name, today, over, ondragover, ondragleave, ondrop }: Props = $props();

	const view = getWorkload();
	const LIMIT = 3;

	let expanded = $state(false);
	let load = $derived(cell.load);
	// One past the limit would only trade a task for a button, so it shows.
	let cut = $derived(cell.entries.length > LIMIT + 1 ? LIMIT : cell.entries.length);
	let first = $derived(cell.entries.slice(0, cut));
	let rest = $derived(cell.entries.slice(cut));

	let words = $derived.by(() => {
		const { labels } = view;
		if (load.count === 0) return "";
		if (load.unestimated === load.count) return labels.tasks(load.count);
		if (load.over > 0) return labels.over(labels.duration(load.over));
		const planned = labels.duration(load.minutes);
		return load.unestimated ? labels.dayMixed(planned, load.unestimated) : planned;
	});
	// No bar over a missing estimate, unless the day is over anyway: it would look emptier than it is.
	let measured = $derived(
		load.capacity !== null && (load.over > 0 || (load.count > 0 && load.unestimated === 0)),
	);
</script>

{#snippet list(entries: WorkloadEntry[])}
	<ul class="flex flex-col gap-0.5">
		{#each entries as entry (entry.task.id)}
			{const live = $derived(view.movedId === entry.task.id)}
			<li class="t-row" in:rowIn={{ live }} out:rowOut={{ live }}>
				<div><WorkloadItem {entry} /></div>
			</li>
		{/each}
	</ul>
{/snippet}

<div
	role="group"
	aria-label={words ? `${name}, ${words}` : name}
	data-workload-day={cell.date}
	{ondragover}
	{ondragleave}
	{ondrop}
	class={cn(
		"min-w-0 gap-1.5 p-1.5 transition-[background-color,outline-color] duration-quick ease-smooth-out",
		"@max-3xl/workload:grid @max-3xl/workload:grid-cols-[3.5rem_minmax(0,1fr)] @max-3xl/workload:gap-2 @max-3xl/workload:ps-3",
		"@3xl/workload:flex @3xl/workload:flex-col",
		cell.entries.length === 0 && "@max-3xl/workload:hidden",
		workloadLooks.dayRule,
		today && workloadLooks.today,
		over && workloadLooks.target,
	)}
>
	{#if words}
		<div
			class="flex min-w-0 text-2xs leading-4 whitespace-nowrap tabular-nums @max-3xl/workload:flex-col @max-3xl/workload:pt-1.5 @3xl/workload:items-center @3xl/workload:gap-1.5 @3xl/workload:px-0.5"
			aria-hidden="true"
		>
			<span class={cn("text-xs text-foreground @3xl/workload:hidden", today && "font-semibold")}>
				{short}
			</span>
			<!-- Grey even past full: a red bar is kept for a person whose whole week is over. -->
			{#if measured}
				<Progress
					size="sm"
					class="min-w-0 flex-1 @max-3xl/workload:hidden"
					value={load.minutes}
					max={load.capacity ?? 0}
					tone="neutral"
				/>
			{/if}
			<span
				class={cn(
					load.unestimated > 0 && load.unestimated < load.count && "whitespace-normal",
					"@max-3xl/workload:whitespace-normal",
					load.over > 0 ? ["font-medium", TONE_TEXT.destructive] : "text-muted-foreground",
				)}
			>
				{words}
			</span>
		</div>
		<div class="flex min-w-0 flex-col gap-0.5">
			{@render list(first)}
			{#if rest.length}
				<Collapsible.Root bind:open={expanded}>
					<Collapsible.Content>{@render list(rest)}</Collapsible.Content>
					<Collapsible.Trigger>
						{#snippet child({ props })}
							<Button
								{...props}
								variant="ghost"
								size="sm"
								class="mt-0.5 w-full justify-start px-2 text-xs font-normal text-muted-foreground aria-expanded:bg-transparent hover:aria-expanded:bg-foreground/6"
							>
								{expanded ? view.labels.less : view.labels.more(rest.length)}
							</Button>
						{/snippet}
					</Collapsible.Trigger>
				</Collapsible.Root>
			{/if}
		</div>
	{/if}
</div>
