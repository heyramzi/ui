<script lang="ts">
	import type { Snippet } from "svelte";
	import {
		CheckCircle,
		CircleDashed,
		DownloadSimple,
		Kanban,
		ListBullets,
		Plus,
		User,
	} from "phosphor-svelte";
	import { FilterItem, FilterPopover } from "@heyramzi/ui/components/list-page";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Toolbar } from "@heyramzi/ui/components/toolbar";
	import { Button } from "@heyramzi/ui/shadcn/button";

	const projects = [
		{ name: "Spring menu", client: "Harbour Bakery", owner: "Ana", status: "open" },
		{ name: "Shop sign", client: "Harbour Bakery", owner: "Tom", status: "done" },
		{ name: "Annual report", client: "Northwind Trading", owner: "Ana", status: "open" },
		{ name: "Photo day", client: "Northwind Trading", owner: "Ines", status: "open" },
		{ name: "New website", client: "Oak and Sons Joinery", owner: "Tom", status: "done" },
	];
	const views = [
		{ value: "list", label: "List", icon: ListBullets },
		{ value: "board", label: "Board", icon: Kanban },
	];
	const owners = ["Ana", "Ines", "Tom"];
	const stages = [
		{ value: "all", label: "All", count: 1284 },
		{ value: "waiting", label: "Waiting for the client", count: 128 },
		{ value: "approved", label: "Approved", count: 1156 },
	];

	let search = $state("");
	let tab = $state("all");
	let view = $state("list");
	let picked = $state<string[]>(["Ana"]);
	let stage = $state("waiting");
	let stageView = $state("board");
	let stageSearch = $state("");
	let medium = $state("");
	let small = $state("");
	let kept = $state("harbour");

	const found = $derived(
		projects.filter(({ name, client }) =>
			`${name} ${client}`.toLowerCase().includes(search.trim().toLowerCase()),
		),
	);
	const tabs = $derived([
		{ value: "all", label: "All", count: found.length },
		{ value: "open", label: "Open", count: found.filter((p) => p.status === "open").length },
		{ value: "done", label: "Done", count: found.filter((p) => p.status === "done").length },
	]);
	const shown = $derived(found.filter((p) => tab === "all" || p.status === tab));

	function toggle(name: string) {
		picked = picked.includes(name) ? picked.filter((n) => n !== name) : [...picked, name];
	}
</script>

{#snippet part(body: Snippet, name: string, use: string)}
	<li class="flex min-w-0 flex-col gap-3">
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
		{@render body()}
	</li>
{/snippet}

{#snippet create()}
	<Button size="sm">
		<Plus aria-hidden="true" />
		<span class="group-data-[fold=3]/toolbar:sr-only">New project</span>
	</Button>
{/snippet}

{#snippet owner()}
	<FilterPopover label="Owner" icon={User} count={picked.length} onClear={() => (picked = [])}>
		{#each owners as name (name)}
			<FilterItem checked={picked.includes(name)} onclick={() => toggle(name)}>
				{name}
			</FilterItem>
		{/each}
	</FilterPopover>
{/snippet}

{#snippet whole()}
	<div class="flex flex-col gap-3">
		<Toolbar
			bind:search
			bind:tab
			bind:view
			{tabs}
			{views}
			searchPlaceholder="Search projects"
			searchLabel="Search projects"
			tabsLabel="Status"
			actions={create}
		/>
		<ul class={view === "board" ? "grid gap-2 @lg:grid-cols-3" : "flex flex-col"}>
			{#each shown as { name, client, status } (name)}
				<li
					class={[
						"flex min-h-9 items-center gap-2 text-sm",
						view === "board" ? "rounded-lg border border-border px-3" : "border-b border-border",
					]}
				>
					{#if status === "done"}
						<CheckCircle aria-hidden="true" class="size-4 shrink-0 text-muted-foreground" />
					{:else}
						<CircleDashed aria-hidden="true" class="size-4 shrink-0 text-muted-foreground" />
					{/if}
					<span class="min-w-0 truncate">{name}</span>
					{#if view === "list"}
						<span class="ml-auto min-w-0 truncate text-muted-foreground">{client}</span>
					{/if}
				</li>
			{:else}
				<li class="py-2 text-sm text-muted-foreground">No project has these words.</li>
			{/each}
		</ul>
	</div>
{/snippet}

{#snippet filtered()}
	<Toolbar search="" searchPlaceholder="Search tasks" searchLabel="Search tasks" filters={owner}>
		{#snippet actions()}
			<Button size="sm" variant="outline"><DownloadSimple aria-hidden="true" /> Export</Button>
		{/snippet}
	</Toolbar>
{/snippet}

{#snippet alone()}
	<Toolbar bind:tab {tabs} tabsLabel="Status, alone" />
{/snippet}

{#snippet half()}
	<div class="max-w-130 min-w-0 rounded-lg border border-border p-3">
		<Toolbar
			bind:search={medium}
			bind:tab
			bind:view
			{tabs}
			{views}
			searchLabel="Search, half folded"
			tabsLabel="Status, half folded"
			viewLabel="View, half folded"
			actions={create}
		/>
	</div>
{/snippet}

{#snippet folded()}
	<div class="max-w-84 min-w-0 rounded-lg border border-border p-3">
		<Toolbar
			bind:search={small}
			bind:tab
			bind:view
			{tabs}
			{views}
			searchLabel="Search, folded"
			tabsLabel="Status, folded"
			viewLabel="View, folded"
			actions={create}
		/>
	</div>
{/snippet}

{#snippet searched()}
	<div class="max-w-84 min-w-0 rounded-lg border border-border p-3">
		<Toolbar
			bind:search={kept}
			bind:tab
			bind:view
			{tabs}
			{views}
			searchLabel="Search clients"
			tabsLabel="Status, searched"
			viewLabel="View, searched"
			actions={create}
		/>
	</div>
{/snippet}

{#snippet crowded()}
	<div class="max-w-84 min-w-0 rounded-lg border border-border p-3">
		<Toolbar
			bind:search={stageSearch}
			bind:tab={stage}
			bind:view={stageView}
			tabs={stages}
			{views}
			searchLabel="Search invoices"
			tabsLabel="Stage"
			viewLabel="View, crowded"
			filters={owner}
			actions={create}
		/>
	</div>
{/snippet}

<div class="@container flex w-full max-w-3xl min-w-0 flex-col gap-12">
	<section class="flex min-w-0 flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex min-w-0 flex-col gap-10">
			{@render part(
				whole,
				"Search, tabs, views and an action",
				"One row over a list. Type or pick a tab, and the list follows.",
			)}
			{@render part(
				filtered,
				"With a filter",
				"The filter sits beside the search. Its number says how many are on.",
			)}
			{@render part(alone, "Tabs alone", "With no search, the tabs take the left edge.")}
		</ul>
	</section>

	<section class="flex min-w-0 flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex min-w-0 flex-col gap-10">
			{@render part(
				half,
				"In a 520px pane",
				"The tabs and views fold into menus. The row reads its own width, not the screen's.",
			)}
			{@render part(
				folded,
				"In a 336px pane",
				"The search folds too. It opens over the whole row, and Escape closes it.",
			)}
			{@render part(
				searched,
				"Folded with a search on",
				"The button is filled in, so nobody forgets that the list is searched.",
			)}
			{@render part(
				crowded,
				"Too much for the pane",
				"The menus scroll sideways. The action stays in view.",
			)}
		</ul>
	</section>
</div>
