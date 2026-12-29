<script lang="ts">
	import { DotsThree, Warning } from "phosphor-svelte";
	import { cn } from "#src/lib/utils.js";
	import { TONE_ICON } from "#src/lib/tone.js";
	import { Button } from "#src/ui/button/index.js";
	import { workloadLooks } from "#src/components/work-parts/looks.js";
	import { getWorkload } from "#src/work/workload/context.js";
	import WorkloadTitle from "#src/work/workload/workload-title.svelte";
	import type { WorkloadEntry } from "#src/work/workload/types.js";

	interface Props {
		entry: WorkloadEntry;
	}

	let { entry }: Props = $props();

	const view = getWorkload();
	let task = $derived(entry.task);
	let labels = $derived(view.labels);
	let time = $derived(entry.minutes === null ? null : labels.duration(entry.minutes));
	// "2h of 6h" when this day is only part of the task.
	let detail = $derived.by(() => {
		const parts = [task.context];
		if (task.overdue) parts.push(labels.overdue);
		if (time && task.days.length > 1 && task.estimateMinutes !== null)
			parts.push(labels.share(time, labels.duration(task.estimateMinutes)));
		else parts.push(time ?? labels.noEstimate);
		return parts.filter(Boolean).join(", ");
	});
</script>

<!-- One planned task on one day: a single line, its title then its time. -->
<div
	role="group"
	aria-label={task.title}
	data-workload-item={task.id}
	draggable={view.canPlan}
	ondragstart={(event) => view.lift(event, task)}
	ondragend={view.release}
	class={cn(
		"@container/item hover-row relative flex h-7 items-center gap-1.5 ps-2 pe-2 text-xs any-pointer-coarse:h-11 any-pointer-coarse:pe-0.5",
		workloadLooks.item,
		view.canPlan && "cursor-grab active:cursor-grabbing",
		view.heldId === task.id && workloadLooks.held,
	)}
>
	{#if task.overdue}
		<Warning
			weight="bold"
			class={cn("size-3 shrink-0", TONE_ICON.destructive)}
			aria-hidden="true"
		/>
	{/if}
	<WorkloadTitle {task} {detail} class="flex-1" />
	{#if time}
		<!-- In a narrow day the title keeps the line: the day's own total still says the time. -->
		<span
			class="hidden shrink-0 text-muted-foreground tabular-nums @min-[7.5rem]/item:block"
			aria-hidden="true"
		>
			{time}
		</span>
	{/if}
	{#if view.canPlan}
		<!-- With a mouse it covers the time on hover, so the title keeps its width. On touch it has its own place. -->
		<span
			class={cn(
				"row-action pointer-events-none absolute inset-y-0 end-0 flex items-center *:pointer-events-auto any-pointer-coarse:static",
				"any-pointer-fine:any-pointer-coarse:static",
				workloadLooks.itemCover,
				"any-pointer-coarse:bg-transparent",
			)}
		>
			<Button
				variant="ghost"
				size="sm"
				icon
				data-workload-plan
				aria-label={labels.planTask(task.title)}
				aria-haspopup="dialog"
				aria-expanded={view.planningId === task.id}
				onclick={(event: MouseEvent) => view.openPlan(task, event.currentTarget as HTMLElement)}
			>
				<DotsThree weight="bold" aria-hidden="true" />
			</Button>
		</span>
	{/if}
</div>
