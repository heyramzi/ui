<script lang="ts">
	import { Button } from "#src/ui/button/index.js";
	import * as Popover from "#src/ui/popover/index.js";
	import { MarkPicker } from "#src/components/picker/index.js";
	import SectionLabel from "#src/components/section-header/section-label.svelte";
	import { SegmentedFilter } from "#src/components/segmented/index.js";
	import { getWorkload } from "#src/work/workload/context.js";
	import type { WorkloadPlan, WorkloadRow, WorkloadTask } from "#src/work/workload/types.js";

	interface Props {
		task: WorkloadTask;
		anchor: HTMLElement;
		rows: readonly WorkloadRow[];
		days: readonly string[];
		today: string | undefined;
		shortDay: (date: string) => string;
		weekday: (date: string) => string;
		onPlan: (plan: WorkloadPlan) => void;
		/** Closed without planning. */
		onClose: () => void;
	}

	let { task, anchor, rows, days, today, shortDay, weekday, onPlan, onClose }: Props = $props();

	const view = getWorkload();
	const NOBODY = "nobody";
	let labels = $derived(view.labels);
	let planned = $derived(task.days.length > 0);

	// It opens on where the task is, or on today. The parent draws a new card for each task.
	// svelte-ignore state_referenced_locally
	let who = $state(task.personId ? `p:${task.personId}` : NOBODY);
	// svelte-ignore state_referenced_locally
	let day = $state(
		task.days.map((entry) => entry.date).find((date) => days.includes(date)) ??
			(today && days.includes(today) ? today : (days[0] ?? "")),
	);

	// The room each person has sits beside their name: that's what picks them.
	let people = $derived([
		...rows.flatMap(({ person, load }) => {
			if (!person) return [];
			const hint =
				load.over > 0
					? labels.over(labels.duration(load.over))
					: load.left !== null
						? labels.left(labels.duration(load.left))
						: labels.tasks(load.count);
			return [
				{
					value: `p:${person.id}`,
					label: person.name,
					hint,
					image: person.avatarUrl ?? undefined,
				},
			];
		}),
		{ value: NOBODY, label: labels.unassigned },
	]);
	let dayOptions = $derived(days.map((date) => ({ value: date, label: weekday(date) })));
	let about = $derived(
		[
			task.context,
			task.estimateMinutes === null ? labels.noEstimate : labels.duration(task.estimateMinutes),
		]
			.filter(Boolean)
			.join(", "),
	);
</script>

<Popover.Root bind:open={() => true, (next) => !next && onClose()}>
	<Popover.Content
		customAnchor={anchor}
		align="end"
		class="w-72 p-3"
		aria-label={labels.planTask(task.title)}
		onCloseAutoFocus={(event) => event.preventDefault()}
		onInteractOutside={(event) => {
			// Its own trigger closes it on the click that follows.
			if (event.target instanceof Node && anchor.contains(event.target)) event.preventDefault();
		}}
	>
		<div class="flex flex-col gap-3">
			<div>
				<p class="text-sm font-medium text-pretty [overflow-wrap:anywhere]">{task.title}</p>
				<p class="text-xs text-muted-foreground tabular-nums">{about}</p>
			</div>
			<div class="flex flex-col gap-1">
				<SectionLabel>{labels.person}</SectionLabel>
				<MarkPicker
					options={people}
					value={who}
					onSelect={(next) => (who = next)}
					ariaLabel={labels.person}
					shape="circle"
					class="-ms-1.5"
				/>
			</div>
			<div class="flex flex-col gap-1.5">
				<SectionLabel>{labels.day}</SectionLabel>
				<SegmentedFilter options={dayOptions} bind:value={day} ariaLabel={labels.day} max="none" />
			</div>
			<div class="flex items-center justify-between gap-2">
				{#if planned}
					<Button variant="ghost" onclick={() => onPlan({ personId: task.personId, date: null })}>
						{labels.unplan}
					</Button>
				{/if}
				<Button
					class="ms-auto"
					onclick={() => onPlan({ personId: who === NOBODY ? null : who.slice(2), date: day })}
				>
					{planned ? labels.moveTo(shortDay(day)) : labels.planOn(shortDay(day))}
				</Button>
			</div>
		</div>
	</Popover.Content>
</Popover.Root>
