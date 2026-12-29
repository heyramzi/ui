<script lang="ts">
	import type { Snippet } from "svelte";
	import { TaskList, addDays, todayIso, type KanbanMove } from "@heyramzi/ui/work";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import * as Avatar from "@heyramzi/ui/shadcn/avatar";

	type Task = {
		id: string;
		group: string;
		title: string;
		order: string;
		owner?: string;
		due?: string;
	};
	type Group = { id: string; label: string; hue?: string; parent?: string };

	const todo = { id: "todo", label: "To do", hue: "var(--color-muted-foreground)" };
	const doing = { id: "doing", label: "In progress", hue: "var(--color-info)" };
	const done = { id: "done", label: "Done", hue: "var(--color-success)" };
	const clients: Group[] = [
		{ id: "morel", label: "Atelier Morel" },
		{ id: "morel-site", label: "Website", hue: "var(--color-info)", parent: "morel" },
		{ id: "morel-audit", label: "Audit", hue: "var(--color-warning)", parent: "morel" },
		{ id: "acme", label: "Acme Freight" },
	];

	const today = todayIso();
	const on = (days: number) => addDays(today, days);
	const dates = new Intl.DateTimeFormat("en-US", {
		month: "short",
		day: "numeric",
		timeZone: "UTC",
	});

	const work: Task[] = [
		{ id: "1", group: "todo", order: "a0", title: "Draft the release notes", owner: "Ada" },
		{ id: "2", group: "todo", order: "a1", title: "Pick a shipping date" },
		{
			id: "3",
			group: "todo",
			order: "a2",
			title: "Record the demo video",
			owner: "Cleo Martin",
			due: on(6),
		},
		{
			id: "4",
			group: "doing",
			order: "a0",
			title: "Send the signed contract to Atelier Morel",
			owner: "Dana Weber",
			due: on(-3),
		},
		{
			id: "5",
			group: "doing",
			order: "a1",
			title: "Build the onboarding flow",
			owner: "Bo Lind",
			due: on(2),
		},
		{
			id: "6",
			group: "done",
			order: "a0",
			title: "Interview five customers",
			owner: "Cleo Martin",
			due: on(-8),
		},
	];

	const lists = $state({
		main: work,
		nested: work.map((task, index) => ({
			...task,
			group: ["morel-site", "morel-site", "morel-audit", "acme", "acme", "morel-audit"][index],
		})),
		flat: work.slice(0, 5),
		empty: work.slice(0, 2),
		long: [
			{
				...work[2],
				group: "todo",
				title:
					"Ask Vandenbroucke, Oyelaran and Associates for the final copy, the photos and the logo of the spring campaign",
				owner: "Maria-Fernanda Vandenbroucke-Oyelaran",
			},
			work[0],
		],
		many: Array.from({ length: 100 }, (_, index): Task => ({
			id: `m${index}`,
			group: index < 60 ? "todo" : "doing",
			order: `b${String(index).padStart(2, "0")}5`,
			title: `Call client number ${index + 1}`,
			owner: index % 3 ? "Bo Lind" : undefined,
			due: index % 4 ? on(index - 5) : undefined,
		})),
	});
	type Name = keyof typeof lists;

	const columns =
		"grid grid-cols-[minmax(0,1fr)_6rem_8rem] gap-3 max-sm:grid-cols-[minmax(0,1fr)_6rem]";

	function move(name: Name, id: string, { columnId, boardOrder }: KanbanMove) {
		lists[name] = lists[name].map((task) =>
			task.id === id ? { ...task, group: columnId, order: boardOrder ?? task.order } : task,
		);
	}
</script>

{#snippet head()}
	<div class="{columns} w-full px-3">
		<span>Task</span>
		<span>Due</span>
		<span class="max-sm:hidden">Owner</span>
	</div>
{/snippet}

{#snippet line(task: Task)}
	{const late = $derived(!!task.due && task.due < today && task.group !== "done")}
	<div class="{columns} items-center px-1.5 text-sm">
		<span class="truncate" title={task.title}>{task.title}</span>
		<span
			class={[
				"text-xs tabular-nums",
				late ? "font-medium text-destructive-ink" : "text-muted-foreground",
			]}
		>
			{task.due ? dates.format(new Date(`${task.due}T00:00:00Z`)) : "No date"}{late ? ", late" : ""}
		</span>
		<span class="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground max-sm:hidden">
			{#if task.owner}
				<Avatar.Root size="xs" name={task.owner} />
				<span class="truncate">{task.owner}</span>
			{:else}
				No owner
			{/if}
		</span>
	</div>
{/snippet}

{#snippet list(name: Name, groups: Group[], collapsed?: string[])}
	<TaskList
		{groups}
		{collapsed}
		items={lists[name]}
		getId={(task) => task.id}
		getGroup={(task) => task.group}
		getParent={(group) => group.parent}
		boardOrder={(task) => task.order}
		onMove={(id, to) => move(name, id, to)}
		flat={name === "flat"}
		head={name === "main" || name === "many" ? head : undefined}
		renderRow={line}
	/>
{/snippet}

{#snippet main()}{@render list("main", [todo, doing, done])}{/snippet}
{#snippet nested()}{@render list("nested", clients)}{/snippet}
{#snippet flat()}
	<div class="overflow-hidden rounded-xl bg-card shadow-card">
		{@render list("flat", [todo, doing])}
	</div>
{/snippet}
{#snippet folded()}{@render list("main", [todo, doing, done], ["todo", "done"])}{/snippet}
{#snippet empty()}{@render list("empty", [todo, doing])}{/snippet}
{#snippet long()}
	{@render list("long", [
		{ ...todo, label: "Waiting for an answer from the client, a partner or the bank" },
	])}
{/snippet}
{#snippet many()}
	<div class="flex max-h-90 flex-col">{@render list("many", [todo, doing])}</div>
{/snippet}

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="flex min-w-0 flex-col gap-3">
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
		{@render part()}
	</li>
{/snippet}

<div class="flex w-full max-w-3xl min-w-0 flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				main,
				"In groups",
				"Drag a row to another group, or hold Alt and press the up or down key. Add Shift to move it one row.",
			)}
			{@render row(
				nested,
				"Groups inside a group",
				"A client holds its projects, and they fold with it.",
			)}
			{@render row(
				flat,
				"Flat",
				"On a page that is already a panel, a line parts the groups and the grey goes.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(folded, "Folded groups", "A folded group keeps its name and its count.")}
			{@render row(empty, "An empty group", "A dashed box holds the place. Drop a row on it.")}
			{@render row(
				long,
				"Long words",
				"A long title is cut on one line. Point at it to read it all.",
			)}
			{@render row(
				many,
				"A hundred rows",
				"The list scrolls, and the name of the group stays at the top.",
			)}
		</ul>
	</section>
</div>
