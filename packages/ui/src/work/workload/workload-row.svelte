<script lang="ts">
	import { CaretDown, User } from "phosphor-svelte";
	import { cn } from "#src/lib/utils.js";
	import { TONE_TEXT } from "#src/lib/tone.js";
	import { Avatar, AvatarFallback } from "#src/ui/avatar/index.js";
	import { Button } from "#src/ui/button/index.js";
	import { Progress } from "#src/ui/progress/index.js";
	import { workloadLooks } from "#src/components/work-parts/looks.js";
	import { getWorkload } from "#src/work/workload/context.js";
	import WorkloadDay from "#src/work/workload/workload-day.svelte";
	import WorkloadHours from "#src/work/workload/workload-hours.svelte";
	import type { WorkloadRow } from "#src/work/workload/types.js";

	interface Props {
		row: WorkloadRow;
		today: string | undefined;
		/** On a phone the days fold under the person. Side by side they always show. */
		open: boolean;
		onToggle: () => void;
		/** The day a task is held over, when it's one of this person's. */
		overDate: string | null;
		shortDay: (date: string) => string;
		longDay: (date: string) => string;
		onCapacityChange?: (personId: string, minutes: number) => void | Promise<void>;
		ondragover: (event: DragEvent, date: string) => void;
		ondragleave: (event: DragEvent) => void;
		ondrop: (event: DragEvent, date: string) => void;
	}

	let {
		row,
		today,
		open,
		onToggle,
		overDate,
		shortDay,
		longDay,
		onCapacityChange,
		ondragover,
		ondragleave,
		ondrop,
	}: Props = $props();

	const view = getWorkload();
	const uid = $props.id();

	let labels = $derived(view.labels);
	let load = $derived(row.load);
	let name = $derived(row.person?.name ?? labels.unassigned);
	let measured = $derived(load.count > load.unestimated);

	let planned = $derived(labels.duration(load.minutes));
	let capacity = $derived(load.capacity === null ? null : labels.duration(load.capacity));
	// A sum is only written when an estimate stands behind it, never a 0h that isn't true.
	let summary = $derived.by(() => {
		if (load.count === 0) return capacity ? labels.load(planned, capacity) : labels.nothingPlanned;
		if (!measured) return labels.noEstimates(load.count);
		return capacity ? labels.load(planned, capacity) : planned;
	});
	let missing = $derived(
		measured && load.unestimated > 0 ? labels.unestimated(load.unestimated) : null,
	);
	let verdict = $derived(
		load.over > 0
			? labels.over(labels.duration(load.over))
			: load.left !== null
				? labels.left(labels.duration(load.left))
				: null,
	);
	// The hours open from the sum they're part of, or stand alone when there is none.
	let inSummary = $derived(capacity !== null && (measured || load.count === 0));
	let free = $derived(
		row.cells
			.filter((cell) => cell.entries.length === 0)
			.map((cell) => shortDay(cell.date))
			.join(", "),
	);
</script>

{#snippet hours(words: string, continues = false)}
	{#if onCapacityChange && row.person}
		<WorkloadHours person={row.person} {words} {continues} {onCapacityChange} />
	{:else if capacity}
		<span>{words}{continues ? "," : ""}</span>
	{/if}
{/snippet}

<section
	aria-label={[name, summary, missing, verdict].filter(Boolean).join(", ")}
	data-workload-person={row.person?.id ?? ""}
	class={cn("@3xl/workload:grid @3xl/workload:grid-cols-(--wl-cols)", workloadLooks.rowRule)}
>
	<div
		class="relative flex min-w-0 items-start gap-2.5 bg-card p-3 @3xl/workload:sticky @3xl/workload:start-0 @3xl/workload:z-10 @3xl/workload:py-2.5"
	>
		<Avatar
			size="sm"
			name={row.person ? name : undefined}
			src={row.person?.avatarUrl}
			aria-hidden="true"
			children={row.person ? undefined : nobody}
		/>
		<div class="flex min-w-0 flex-1 flex-col text-xs text-muted-foreground tabular-nums">
			<span class="truncate text-sm leading-6 font-medium text-foreground" title={name}>
				{name}
			</span>
			<div class="flex min-h-6 flex-wrap items-center gap-x-1 leading-6">
				{#if inSummary}
					{@render hours(summary, missing !== null)}
				{:else}
					<span>{missing ? `${summary},` : summary}</span>
				{/if}
				{#if missing}<span>{missing}</span>{/if}
				<span
					class={cn(
						"ms-auto empty:hidden",
						load.over > 0 && ["font-medium", TONE_TEXT.destructive],
					)}
				>
					{#if verdict}
						{verdict}
					{:else if row.person && capacity === null}
						{@render hours(labels.setHours)}
					{:else if capacity !== null && !inSummary}
						{@render hours(labels.weekly(capacity))}
					{/if}
				</span>
			</div>
			{#if load.capacity !== null && load.minutes > 0}
				<Progress
					size="sm"
					class="mt-1"
					value={load.minutes}
					max={load.capacity}
					tone={load.over > 0 ? "destructive" : "neutral"}
					aria-hidden="true"
				/>
			{/if}
		</div>
		{#if load.count > 0}
			<!-- Its hit area is the whole head, and the hours sit above it. -->
			<Button
				variant="ghost"
				size="sm"
				icon
				class="static -me-1 -mt-0.5 text-muted-foreground aria-expanded:bg-transparent after:inset-0 after:size-full after:translate-none any-pointer-coarse:after:size-full @3xl/workload:hidden"
				aria-expanded={open}
				aria-controls="{uid}-days"
				aria-label={open ? labels.hideDays(name) : labels.showDays(name)}
				onclick={onToggle}
			>
				<CaretDown
					class={cn(
						"transition-transform duration-fast ease-smooth-out motion-reduce:transition-none",
						open && "-scale-y-100",
					)}
					aria-hidden="true"
				/>
			</Button>
		{/if}
	</div>

	<div id="{uid}-days" class="workload-days" data-open={open}>
		<div>
			{#each row.cells as cell (cell.date)}
				<WorkloadDay
					{cell}
					short={cell.date === today ? labels.today : shortDay(cell.date)}
					name="{name}, {longDay(cell.date)}{cell.date === today ? `, ${labels.today}` : ''}"
					today={cell.date === today}
					over={overDate === cell.date}
					ondragover={(event) => ondragover(event, cell.date)}
					{ondragleave}
					ondrop={(event) => ondrop(event, cell.date)}
				/>
			{/each}
			{#if free && load.count > 0 && row.person}
				<p class="px-3 pt-1 pb-3 text-xs text-muted-foreground @3xl/workload:hidden">
					{labels.freeDays(free)}
				</p>
			{/if}
		</div>
	</div>
</section>

{#snippet nobody()}
	<AvatarFallback><User aria-hidden="true" class="size-3.5" /></AvatarFallback>
{/snippet}

<style>
	@layer theme, base, components, utilities;

	@layer components {
		/* Side by side, the days are cells of the person's own row. */
		.workload-days,
		.workload-days > div {
			display: contents;
		}

		/* On a phone they fold under the person. A folded day is out of reach of the Tab key too. */
		@container workload (width < 48rem) {
			.workload-days {
				display: grid;
				grid-template-rows: 1fr;
				transition: grid-template-rows var(--duration-fast) var(--ease-smooth-out);
			}

			.workload-days > div {
				display: block;
				min-height: 0;
				overflow: clip;
				transition: visibility var(--duration-fast);
			}

			.workload-days[data-open="false"] {
				grid-template-rows: 0fr;
				transition-duration: var(--duration-quick);
			}

			.workload-days[data-open="false"] > div {
				visibility: hidden;
				transition-duration: var(--duration-quick);
			}
		}

		@media (prefers-reduced-motion: reduce) {
			.workload-days,
			.workload-days > div {
				transition: none;
			}
		}
	}
</style>
