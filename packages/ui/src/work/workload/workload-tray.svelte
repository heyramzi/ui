<script lang="ts">
	import { CalendarBlank, CaretDown, MagnifyingGlass, SidebarSimple, User } from "phosphor-svelte";
	import { rowIn, rowOut } from "#src/animations/list-row.js";
	import { cn } from "#src/lib/utils.js";
	import { TONE_TEXT } from "#src/lib/tone.js";
	import { Avatar } from "#src/ui/avatar/index.js";
	import { Button } from "#src/ui/button/index.js";
	import CountChip from "#src/components/chip/count-chip.svelte";
	import EmptyState from "#src/components/list-page/empty-state.svelte";
	import Picker from "#src/components/picker/picker.svelte";
	import ToolbarSearch from "#src/components/toolbar/toolbar-search.svelte";
	import { toolbarTriggerClass } from "#src/components/toolbar/toolbar-trigger.js";
	import WorkWell from "#src/components/work-parts/work-well.svelte";
	import { workLooks, workloadLooks } from "#src/components/work-parts/looks.js";
	import { getWorkload } from "#src/work/workload/context.js";
	import { trayTasks } from "#src/work/workload/logic.js";
	import WorkloadTitle from "#src/work/workload/workload-title.svelte";
	import type { WorkloadPerson, WorkloadTask } from "#src/work/workload/types.js";

	interface Props {
		tasks: readonly WorkloadTask[];
		people: readonly WorkloadPerson[];
		folded: boolean;
		/** False until the view knows its width. CSS shows the right half until then. */
		measured: boolean;
		onFold: () => void;
		/** A planned task is held over the tray. */
		over: boolean;
		ondragover: (event: DragEvent) => void;
		ondragleave: (event: DragEvent) => void;
		ondrop: (event: DragEvent) => void;
	}

	let { tasks, people, folded, measured, onFold, over, ondragover, ondragleave, ondrop }: Props =
		$props();

	const view = getWorkload();
	const EVERYONE = "everyone";
	const NOBODY = "nobody";

	let query = $state("");
	let who = $state(EVERYONE);

	let labels = $derived(view.labels);
	let byId = $derived(new Map(people.map((person) => [person.id, person])));
	let all = $derived(trayTasks(tasks));
	let total = $derived(all.overdue.length + all.rest.length);
	let filtered = $derived(query.trim() !== "" || who !== EVERYONE);
	let shown = $derived(
		filtered
			? trayTasks(tasks, {
					query,
					personId: who === EVERYONE ? undefined : who === NOBODY ? null : who.slice(2),
				})
			: all,
	);
	let groups = $derived(
		[
			{ id: "overdue", label: labels.overdue, late: true, tasks: shown.overdue },
			{ id: "rest", label: labels.needsDay, late: false, tasks: shown.rest },
		].filter((group) => group.tasks.length > 0),
	);

	// How many each person has waiting, so the filter also says whose pile it is.
	let options = $derived.by(() => {
		const waiting = new Map<string | null, number>();
		for (const task of [...all.overdue, ...all.rest])
			waiting.set(task.personId, (waiting.get(task.personId) ?? 0) + 1);
		const count = (id: string | null) => String(waiting.get(id) ?? 0);
		return [
			{ value: EVERYONE, label: labels.everyone, hint: String(total) },
			...people.map((person) => ({
				value: `p:${person.id}`,
				label: person.name,
				hint: count(person.id),
			})),
			{ value: NOBODY, label: labels.unassigned, hint: count(null) },
		];
	});
	let whoLabel = $derived(options.find((option) => option.value === who)?.label ?? labels.everyone);

	function clear(): void {
		query = "";
		who = EVERYONE;
	}

	function detailOf(task: WorkloadTask): string {
		const person = task.personId ? byId.get(task.personId)?.name : null;
		const time = task.estimateMinutes === null ? null : labels.duration(task.estimateMinutes);
		return [task.context, time, person ?? labels.unassigned].filter(Boolean).join(", ");
	}
</script>

{#snippet row(task: WorkloadTask)}
	{const person = $derived(task.personId ? byId.get(task.personId) : undefined)}
	<div
		role="group"
		aria-label={task.title}
		data-workload-item={task.id}
		draggable={view.canPlan}
		ondragstart={(event) => view.lift(event, task)}
		ondragend={view.release}
		class={cn(
			"hover-row relative flex items-center gap-2 px-1.5 py-1.5",
			workloadLooks.trayRow,
			view.canPlan && "cursor-grab active:cursor-grabbing",
			view.heldId === task.id && workloadLooks.held,
		)}
	>
		<div class="flex min-w-0 flex-1 flex-col">
			<WorkloadTitle {task} detail={detailOf(task)} class="text-(length:--text-control)" />
			{#if task.context || task.estimateMinutes !== null}
				<span class="flex gap-1.5 text-xs text-muted-foreground" aria-hidden="true">
					<span class="truncate">{task.context}</span>
					{#if task.estimateMinutes !== null}
						<span class="ms-auto shrink-0 tabular-nums">
							{labels.duration(task.estimateMinutes)}
						</span>
					{/if}
				</span>
			{/if}
		</div>
		{#if person}
			<Avatar size="xs" name={person.name} src={person.avatarUrl} title={person.name} />
		{:else}
			<span class="size-5 shrink-0" aria-hidden="true"></span>
		{/if}
		{#if view.canPlan}
			<span
				class={cn(
					"row-action pointer-events-none absolute inset-y-0 end-0 flex items-center px-1.5 *:pointer-events-auto any-pointer-coarse:static any-pointer-coarse:px-0",
					workloadLooks.trayCover,
				)}
			>
				<Button
					variant="outline"
					size="sm"
					data-workload-plan
					aria-label={labels.planTask(task.title)}
					aria-haspopup="dialog"
					aria-expanded={view.planningId === task.id}
					onclick={(event: MouseEvent) => view.openPlan(task, event.currentTarget as HTMLElement)}
				>
					{labels.plan}
				</Button>
			</span>
		{/if}
	</div>
{/snippet}

<WorkWell
	role="region"
	aria-label={labels.tray}
	hue="var(--color-primary)"
	active={over}
	scrolls={false}
	class="relative h-full max-h-full w-full"
	{ondragover}
	{ondragleave}
	{ondrop}
>
	<!-- One button in one place for both states, so it keeps the focus when the tray folds. -->
	<Button
		variant="ghost"
		size="sm"
		icon
		class="absolute start-2 top-2 z-10 text-muted-foreground @max-3xl/workload:hidden"
		aria-label={folded ? labels.openTray : labels.foldTray}
		title={folded ? labels.openTray : labels.foldTray}
		onclick={onFold}
	>
		<SidebarSimple class="size-4 -scale-x-100" aria-hidden="true" />
	</Button>
	<div
		class={cn(
			"pointer-events-none absolute inset-x-0 top-11 flex justify-center transition-opacity duration-quick ease-smooth-out",
			measured
				? !folded && "opacity-0"
				: "@max-3xl/workload:opacity-0 @min-[61rem]/workload:opacity-0",
		)}
		aria-hidden="true"
	>
		<CountChip count={total} />
	</div>

	<!-- It holds its width while the tray folds over it, so no line rewraps on the way. -->
	<div
		inert={folded}
		class={cn(
			"flex min-h-0 flex-1 flex-col gap-1.5 p-1.5 transition-opacity duration-quick ease-smooth-out @3xl/workload:w-68",
			measured
				? folded && "opacity-0"
				: "@3xl/workload:opacity-0 @min-[61rem]/workload:opacity-100",
		)}
	>
		<!-- On a phone the tab above already says both. -->
		<div class="flex h-8 shrink-0 items-center gap-2 ps-9 pe-1.5 @max-3xl/workload:hidden">
			<h3 class="truncate text-sm font-medium">{labels.tray}</h3>
			<CountChip count={total} />
		</div>
		{#if total > 0}
			<div class="flex shrink-0 items-center gap-1.5">
				<ToolbarSearch
					bind:value={query}
					placeholder={labels.search}
					label={labels.search}
					class="min-w-0 flex-1"
				/>
				<Picker
					{options}
					value={who}
					onSelect={(next) => (who = next)}
					align="end"
					triggerClass={toolbarTriggerClass({
						active: who !== EVERYONE,
						className: "max-w-28 shrink-0",
					})}
					triggerLabel="{labels.person}: {whoLabel}"
				>
					{#snippet trigger()}
						<User class="size-3.5 shrink-0" aria-hidden="true" />
						{#if who !== EVERYONE}<span class="truncate">{whoLabel}</span>{/if}
						<CaretDown class="size-3 shrink-0" weight="bold" aria-hidden="true" />
					{/snippet}
				</Picker>
			</div>
		{/if}
		<div
			class={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain px-1.5 pb-1.5", workLooks.panel)}
			data-workload-tray
		>
			{#if groups.length === 0}
				{#if total === 0}
					<EmptyState size="sm" icon={CalendarBlank} title={labels.trayEmpty} />
				{:else}
					<EmptyState
						size="sm"
						icon={MagnifyingGlass}
						title={labels.noMatch}
						actionLabel={labels.clear}
						onAction={clear}
					/>
				{/if}
			{/if}
			{#each groups as group (group.id)}
				<section aria-label={group.label}>
					<h4
						class={cn(
							"sticky top-0 z-20 flex h-8 items-center gap-1.5 bg-card px-1.5 text-xs font-medium",
							group.late ? TONE_TEXT.destructive : "text-muted-foreground",
						)}
					>
						{group.label}
						<span class="font-normal text-muted-foreground tabular-nums">
							{group.tasks.length.toLocaleString(view.locale)}
						</span>
					</h4>
					<ul>
						{#each group.tasks as task (task.id)}
							{const live = $derived(!filtered && view.movedId === task.id)}
							<li class="t-row" in:rowIn={{ live }} out:rowOut={{ live }}>
								<div>{@render row(task)}</div>
							</li>
						{/each}
					</ul>
				</section>
			{/each}
		</div>
	</div>
</WorkWell>
