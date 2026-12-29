<script lang="ts">
	import type { Snippet } from "svelte";
	import { KanbanBoard, addDays, todayIso, type KanbanMove } from "@heyramzi/ui/work";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { WorkCard } from "@heyramzi/ui/components/work-parts";
	import * as Avatar from "@heyramzi/ui/shadcn/avatar";

	type Task = {
		id: string;
		status: string;
		title: string;
		order: string;
		owner?: string;
		due?: string;
	};

	const todo = { id: "todo", label: "To do", hue: "var(--color-muted-foreground)" };
	const doing = { id: "doing", label: "In progress", hue: "var(--color-info)" };
	const review = { id: "review", label: "Review", hue: "var(--color-warning)" };
	const done = { id: "done", label: "Done", hue: "var(--color-success)" };

	const today = todayIso();
	const on = (days: number) => addDays(today, days);
	const dates = new Intl.DateTimeFormat("en-US", {
		month: "short",
		day: "numeric",
		timeZone: "UTC",
	});

	const work: Task[] = [
		{ id: "1", status: "todo", order: "a0", title: "Draft the release notes", owner: "Ada" },
		{ id: "2", status: "todo", order: "a1", title: "Pick a shipping date" },
		{
			id: "3",
			status: "todo",
			order: "a2",
			title: "Record the demo video",
			owner: "Cleo Martin",
			due: on(6),
		},
		{
			id: "4",
			status: "doing",
			order: "a0",
			title: "Send the signed contract to Atelier Morel",
			owner: "Dana Weber",
			due: on(-3),
		},
		{
			id: "5",
			status: "doing",
			order: "a1",
			title: "Build the onboarding flow",
			owner: "Bo Lind",
			due: on(2),
		},
		{
			id: "6",
			status: "review",
			order: "a0",
			title: "Write the pricing page",
			owner: "Ada",
			due: on(0),
		},
		{
			id: "7",
			status: "done",
			order: "a0",
			title: "Interview five customers",
			owner: "Cleo Martin",
			due: on(-8),
		},
	];

	const boards = $state({
		main: work,
		rail: work,
		empty: work.filter((task) => task.status === "todo").slice(0, 2),
		locked: [
			{ ...work[3], status: "late" },
			{ ...work[4], status: "doing" },
		],
		long: [
			{
				...work[2],
				status: "todo",
				title:
					"Ask Vandenbroucke, Oyelaran and Associates for the final copy, the photos and the logo of the spring campaign",
				owner: "Maria-Fernanda Vandenbroucke-Oyelaran",
			},
			{
				...work[4],
				status: "todo",
				title: "https://example.com/reports/2026/quarterly-review-final-version-with-comments",
			},
		] as Task[],
		many: Array.from({ length: 100 }, (_, index): Task => ({
			id: `m${index}`,
			status: "todo",
			order: `b${String(index).padStart(2, "0")}5`,
			title: `Call client number ${index + 1}`,
			owner: index % 3 ? "Bo Lind" : undefined,
			due: index % 4 ? on(index - 5) : undefined,
		})),
	});
	type Name = keyof typeof boards;

	let hidden = $state(["review", "done"]);

	function move(name: Name, id: string, { columnId, boardOrder }: KanbanMove) {
		boards[name] = boards[name].map((task) =>
			task.id === id ? { ...task, status: columnId, order: boardOrder ?? task.order } : task,
		);
	}
</script>

{#snippet card(task: Task)}
	{const late = $derived(!!task.due && task.due < today && task.status !== "done")}
	<WorkCard>
		{task.title}
		{#snippet meta()}
			{#if task.due}
				<span class={late ? "font-medium text-destructive-ink" : undefined}>
					{dates.format(new Date(`${task.due}T00:00:00Z`))}{late ? ", late" : ""}
				</span>
			{:else}
				<span>No date</span>
			{/if}
			{#if task.owner}
				<span class="ms-auto flex min-w-0 items-center gap-1.5">
					<Avatar.Root size="xs" name={task.owner} />
					<span class="truncate">{task.owner}</span>
				</span>
			{:else}
				<span class="ms-auto">No owner</span>
			{/if}
		{/snippet}
	</WorkCard>
{/snippet}

{#snippet board(name: Name, columns: { id: string; label: string; droppable?: boolean }[])}
	<KanbanBoard
		{columns}
		items={boards[name]}
		getId={(task) => task.id}
		getColumn={(task) => task.status}
		boardOrder={(task) => task.order}
		onMove={(id, to) => move(name, id, to)}
		hidden={name === "rail" ? hidden : undefined}
		onHiddenChange={(ids) => (hidden = ids)}
		renderCard={card}
	/>
{/snippet}

{#snippet main()}{@render board("main", [todo, doing, review, done])}{/snippet}
{#snippet rail()}{@render board("rail", [todo, doing, review, done])}{/snippet}
{#snippet empty()}{@render board("empty", [todo, doing, done])}{/snippet}
{#snippet locked()}
	{@render board("locked", [
		{ id: "late", label: "Late", droppable: false },
		{ ...doing, label: "In progress" },
		done,
	])}
{/snippet}
{#snippet long()}
	{@render board("long", [
		{ ...todo, label: "Waiting for an answer from the client or a partner" },
		doing,
		done,
	])}
{/snippet}
{#snippet many()}{@render board("many", [todo, doing, done])}{/snippet}

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="flex min-w-0 flex-col gap-3">
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
		{@render part()}
	</li>
{/snippet}

<div class="flex w-full max-w-5xl min-w-0 flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				main,
				"A board",
				"Drag a card to move it, or hold Alt and press an arrow key. On a phone, hold the card first.",
			)}
			{@render row(
				rail,
				"With hidden columns",
				"A column you don't need waits in a list on the right. Press its name to bring it back.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(empty, "Empty columns", "A dashed box holds the place. Drop a card on it.")}
			{@render row(
				locked,
				"A column that takes no card",
				"You can take a card out of Late, but you can't put one in.",
			)}
			{@render row(
				long,
				"Long words",
				"A long title wraps. A long name and a long heading are cut.",
			)}
			{@render row(
				many,
				"A hundred cards",
				"The column shows five of them, and a button opens the rest.",
			)}
		</ul>
	</section>
</div>
