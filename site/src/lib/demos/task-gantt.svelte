<script lang="ts">
	import type { Snippet } from "svelte";
	import { TaskGantt, addDays, todayIso, type GanttChange } from "@heyramzi/ui/work";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";

	type Task = {
		id: string;
		title: string;
		status: string;
		start?: string;
		end?: string;
		progress?: number;
		after?: string[];
		parent?: string;
		milestone?: boolean;
	};

	const groups = [
		{ id: "done", label: "Done", hue: "var(--color-success)" },
		{ id: "doing", label: "In progress", hue: "var(--color-info)" },
		{ id: "todo", label: "To do", hue: "var(--color-muted-foreground)" },
	];

	const today = todayIso();
	const on = (days: number) => addDays(today, days);

	const work: Task[] = [
		{
			id: "1",
			title: "Interview five customers",
			status: "done",
			start: on(-7),
			end: on(-3),
			progress: 1,
		},
		{
			id: "2",
			title: "Write the pricing page",
			status: "doing",
			start: on(-2),
			end: on(3),
			progress: 0.4,
			after: ["1"],
		},
		{
			id: "3",
			title: "Send the signed contract",
			status: "doing",
			start: on(-6),
			end: on(-2),
			progress: 0.6,
		},
		{
			id: "4",
			title: "Record the demo video",
			status: "todo",
			start: on(4),
			end: on(9),
			after: ["2"],
		},
		{ id: "5", title: "Launch day", status: "todo", start: on(11), end: on(11), after: ["4"] },
	];
	const parent: Task = { id: "p", title: "Website for Atelier Morel", status: "doing" };

	const charts = $state({
		main: work,
		groups: work,
		nested: [
			parent,
			{ ...work[1], parent: "p" },
			{ ...work[3], parent: "p" },
			{ ...work[4], parent: "p", milestone: true },
		],
		weeks: work,
		undated: [work[1], { id: "6", title: "Pick a shipping date", status: "todo" }],
		long: [
			{
				...work[1],
				title: "Ask Vandenbroucke, Oyelaran and Associates for the final copy and the photos",
			},
			{
				...work[4],
				title: "Tell Vandenbroucke, Oyelaran and Associates that the new site is live",
				start: on(5),
				end: on(5),
			},
		],
		still: work.slice(0, 3),
		empty: [] as Task[],
	} as Record<string, Task[]>);

	function change(name: string, id: string, dates: GanttChange) {
		charts[name] = charts[name].map((task) => (task.id === id ? { ...task, ...dates } : task));
	}

	/** A task past its end date turns red, whatever its group. */
	const hue = (task: Task) =>
		task.status !== "done" && task.end && task.end < today ? "var(--color-destructive)" : undefined;
</script>

{#snippet chart(name: string)}
	<TaskGantt
		items={charts[name]}
		getId={(task) => task.id}
		getTitle={(task) => task.title}
		getStart={(task) => task.start}
		getEnd={(task) => task.end}
		getProgress={(task) => task.progress}
		getDependsOn={(task) => task.after}
		getHue={hue}
		groups={name === "groups" ? groups : undefined}
		getGroup={name === "groups" ? (task) => task.status : undefined}
		getParent={name === "nested" ? (task) => task.parent : undefined}
		isMilestone={(task) => !!task.milestone}
		dayWidth={name === "weeks" ? 12 : undefined}
		{today}
		labelWidth={200}
		onDatesChange={name === "still" ? undefined : (id, dates) => change(name, id, dates)}
	/>
{/snippet}

{#snippet main()}{@render chart("main")}{/snippet}
{#snippet grouped()}{@render chart("groups")}{/snippet}
{#snippet nested()}{@render chart("nested")}{/snippet}
{#snippet weeks()}{@render chart("weeks")}{/snippet}
{#snippet undated()}{@render chart("undated")}{/snippet}
{#snippet long()}{@render chart("long")}{/snippet}
{#snippet still()}{@render chart("still")}{/snippet}
{#snippet empty()}{@render chart("empty")}{/snippet}

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="flex min-w-0 flex-col gap-3">
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
		{@render part()}
	</li>
{/snippet}

<div class="flex w-full max-w-4xl min-w-0 flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				main,
				"By day",
				"Drag a bar to move it, or drag its edge to make it longer. A late task is red.",
			)}
			{@render row(grouped, "In groups", "A thin line shows how long each group takes.")}
			{@render row(
				nested,
				"Tasks inside a task",
				"The outline bar covers everything under it. The flag marks one date.",
			)}
			{@render row(weeks, "By week", "Narrow days fit two months on the screen.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(undated, "No dates", "A task with no date keeps its row.")}
			{@render row(long, "Long words", "A long title is cut, on the left and in its bar.")}
			{@render row(still, "Read only", "The bars stay where they are.")}
			{@render row(empty, "No tasks", "The dates stay, and one row says there's nothing yet.")}
		</ul>
	</section>
</div>
