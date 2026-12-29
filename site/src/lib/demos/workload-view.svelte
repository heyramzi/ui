<script lang="ts">
	import {
		WorkloadView,
		addDays,
		todayIso,
		type WorkloadPlan,
		type WorkloadTask,
	} from "@heyramzi/ui/work";
	import { SegmentedFilter } from "@heyramzi/ui/components/segmented";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { CaretLeft, CaretRight } from "phosphor-svelte";
	import { freshStart, mondayOf, plannedWeek, team, workdays } from "#lib/fixtures/workload.js";

	const today = todayIso();
	const thisWeek = mondayOf(today);
	const weekFormat = new Intl.DateTimeFormat("en-US", {
		month: "long",
		day: "numeric",
		timeZone: "UTC",
	});

	const states = [
		{ value: "planned", label: "Planned week" },
		{ value: "fresh", label: "Day one" },
	] as const;
	type State = (typeof states)[number]["value"];

	// One list per state, so what you plan in one is still there when you come back.
	let shown = $state<State>("planned");
	let lists = $state.raw<Record<State, WorkloadTask[]>>({
		planned: plannedWeek(thisWeek),
		fresh: freshStart(thisWeek),
	});
	let people = $state.raw({
		planned: team,
		fresh: team.map((person) => ({ ...person, capacityMinutes: null as number | null })),
	});
	let monday = $state(thisWeek);

	// Your server decides how a task spreads over its days. Here each move lands on one.
	function onPlan(id: string, plan: WorkloadPlan) {
		const list = lists[shown].map((task) =>
			task.id === id
				? {
						...task,
						personId: plan.personId,
						days: plan.date ? [{ date: plan.date, minutes: task.estimateMinutes ?? 0 }] : [],
					}
				: task,
		);
		lists = { ...lists, [shown]: list };
	}

	function onCapacityChange(id: string, minutes: number) {
		const next = people[shown].map((person) =>
			person.id === id ? { ...person, capacityMinutes: minutes } : person,
		);
		people = { ...people, [shown]: next };
	}
</script>

{#key shown}
	<WorkloadView
		people={people[shown]}
		tasks={lists[shown]}
		days={workdays(monday)}
		{today}
		{onPlan}
		{onCapacityChange}
	>
		{#snippet toolbar()}
			<div class="flex items-center gap-1">
				<Button
					variant="ghost"
					size="sm"
					icon
					aria-label="Previous week"
					onclick={() => (monday = addDays(monday, -7))}
				>
					<CaretLeft aria-hidden="true" />
				</Button>
				<Button
					variant="ghost"
					size="sm"
					icon
					aria-label="Next week"
					onclick={() => (monday = addDays(monday, 7))}
				>
					<CaretRight aria-hidden="true" />
				</Button>
				<h2 class="px-1 text-sm font-medium tabular-nums">
					Week of {weekFormat.format(new Date(`${monday}T00:00:00Z`))}
				</h2>
				{#if monday !== thisWeek}
					<Button variant="ghost" size="sm" onclick={() => (monday = thisWeek)}>This week</Button>
				{/if}
			</div>
			<div class="ms-auto">
				<SegmentedFilter options={states} bind:value={shown} ariaLabel="Demo data" block={false} />
			</div>
		{/snippet}
	</WorkloadView>
{/key}
