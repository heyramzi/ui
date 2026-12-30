<script lang="ts">
	import { type Snippet, tick } from "svelte";
	import {
		Pagination,
		RowArrow,
		anyContainsQuery,
		formatCount,
		normalizeQuery,
		paginateRows,
		sortRows,
		type SortState,
	} from "@heyramzi/ui/components/data-table";
	import { SectionCard } from "@heyramzi/ui/components/section-card";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { TableView, type TableCell, type TableColumn } from "@heyramzi/ui/components/table-view";
	import * as Alert from "@heyramzi/ui/shadcn/alert";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import * as ContextMenu from "@heyramzi/ui/shadcn/context-menu";
	import * as Empty from "@heyramzi/ui/shadcn/empty";
	import { Input } from "@heyramzi/ui/shadcn/input";
	import { MagnifyingGlass, UsersThree, XCircle } from "phosphor-svelte";

	type Client = { id: string; name: string; city: string; projects: number; revenue: number };

	const clients: Client[] = [
		{ id: "c1", name: "Brightwell Legal", city: "Lyon", projects: 4, revenue: 18400 },
		{ id: "c2", name: "Acme Freight", city: "Rotterdam", projects: 2, revenue: 9600 },
		{ id: "c3", name: "Birchwood Logistics", city: "Leeds", projects: 1, revenue: 3200 },
		{ id: "c4", name: "Atelier Morel", city: "Paris", projects: 6, revenue: 27100 },
		{ id: "c5", name: "Harbor Dental", city: "Bordeaux", projects: 3, revenue: 12800 },
		{ id: "c6", name: "Kestrel Surveys", city: "Edinburgh", projects: 2, revenue: 7450 },
		{ id: "c7", name: "Maison Duval", city: "Lille", projects: 5, revenue: 21900 },
		{ id: "c8", name: "Pinewood Plumbing", city: "Bristol", projects: 1, revenue: 2800 },
		{ id: "c9", name: "Studio Verre", city: "Nantes", projects: 3, revenue: 11300 },
		{ id: "c10", name: "Tidewater Marine", city: "Antwerp", projects: 2, revenue: 8900 },
	];
	const few = clients.slice(0, 3);
	const euros = (value: unknown) => `€${Number(value).toLocaleString("en-US")}`;

	const name: TableColumn<Client> = { key: "name", label: "Client", class: "font-medium" };
	const city: TableColumn<Client> = { key: "city", label: "City", muted: true };
	const projects: TableColumn<Client> = {
		key: "projects",
		label: "Projects",
		numeric: true,
		width: "7rem",
	};
	const revenue: TableColumn<Client> = {
		key: "revenue",
		label: "Revenue",
		numeric: true,
		width: "7rem",
		format: euros,
	};
	const short = [name, city, revenue];

	// The full list: search, sort, pages and a reload.
	const pageSize = 4;
	const listColumns: TableColumn<Client>[] = [
		...[name, city, projects, revenue].map((column) => ({ ...column, sortable: true })),
		{ key: "arrow", label: "Arrow", width: "2rem" },
	];
	let query = $state("");
	let sort = $state<SortState<Client>>({ key: "revenue", direction: "desc" });
	let page = $state(1);
	let loading = $state(false);
	const matches = $derived(
		clients.filter((c) => anyContainsQuery([c.name, c.city], normalizeQuery(query))),
	);

	function reload() {
		loading = true;
		setTimeout(() => (loading = false), 1200);
	}

	// Ranked by the table itself: it sorts, cuts and pages.
	type Ranked = Client & { change: number | null };
	const longName = "Atelier Morel, Vandenbroucke, Oyelaran and Associates";
	const changes = [12, -8, null, 31, 4, -15, 9, 0, 22, -3];
	const ranked: Ranked[] = clients.map((client, index) => ({
		...client,
		name: client.id === "c4" ? longName : client.name,
		change: changes[index],
	}));
	const top = Math.max(...ranked.map((client) => client.revenue));
	const rankedColumns: TableColumn<Ranked>[] = [
		{
			key: "name",
			label: "Client",
			strong: true,
			title: (client) => (client.name.length > 20 ? client.name : undefined),
		},
		{
			key: "change",
			label: "Change",
			hint: "Against the same month last year",
			numeric: true,
			width: "6.5rem",
			sort: (client) => client.change ?? -Infinity,
			negative: (client) => (client.change ?? 0) < 0,
			format: (value) => (value === null ? "" : `${Number(value) > 0 ? "+" : ""}${value}%`),
		},
		{
			key: "revenue",
			label: "Revenue",
			numeric: true,
			width: "7rem",
			sort: (client) => client.revenue,
			format: euros,
		},
		{
			key: "share",
			label: "Of the best",
			hint: "Revenue against the client who pays the most",
			numeric: true,
			width: "12rem",
			hideBelow: "sm",
			value: (client) => client.revenue / top,
			bar: (client) => client.revenue / top,
			format: (value) => `${Math.round(Number(value) * 100)}%`,
		},
	];
	let rank = $state<SortState>({ key: "revenue", direction: "desc" });

	type Line = { id: string; item: string; hours: number; total: number };
	let lines = $state<Line[]>([
		{ id: "audit", item: "Audit and scoping", hours: 12, total: 1800 },
		{ id: "build", item: "Build the first module", hours: 40, total: 6000 },
		{ id: "handover", item: "Handover and training", hours: 8, total: 1200 },
	]);
	const lineColumns: TableColumn<Line>[] = [
		{ key: "item", label: "Item", sortable: true },
		{ key: "hours", label: "Hours", numeric: true, width: "6rem", sortable: true },
		{
			key: "total",
			label: "Total",
			numeric: true,
			width: "8rem",
			sortable: true,
			format: (v) => `$${Number(v).toLocaleString("en-US")}`,
		},
	];
	let lineSort = $state<SortState<Line>>(null);
	const footer = $derived<Line>({
		id: "sum",
		item: "Total",
		hours: lines.reduce((sum, line) => sum + line.hours, 0),
		total: lines.reduce((sum, line) => sum + line.total, 0),
	});

	let selected = $state(new Set(["c2"]));
	let collapsed = $state(new Set<string>());
	const sizeOf = (client: Client) => (client.projects > 3 ? "Large" : "Small");
	const grouped = clients.slice(0, 5).toSorted((a, b) => sizeOf(a).localeCompare(sizeOf(b)));
	let open = $state(["c1"]);

	const wideColumns: TableColumn<Client>[] = [
		{ ...name, sticky: true, width: "10rem" },
		{ ...city, width: "12rem" },
		{ ...projects, width: "12rem" },
		{ ...revenue, width: "12rem" },
		{ key: "id", label: "Account", width: "12rem", format: (v) => `Account ${String(v)}` },
	];
	const longRows: Client[] = [
		{
			id: "l1",
			name: "Atelier Morel, Vandenbroucke, Oyelaran and Associates",
			city: "Saint-Germain-en-Laye, Île-de-France",
			projects: 12,
			revenue: 1284600,
		},
		{ id: "l2", name: "Acme", city: "Rotterdam", projects: 1, revenue: 0 },
	];

	let attempt = $state<"failed" | "loading" | "done">("failed");
	let retried = $state<HTMLElement | null>(null);

	function retry() {
		attempt = "loading";
		setTimeout(async () => {
			attempt = "done";
			await tick();
			// The button is gone, so the keyboard lands on the list it brought back.
			retried?.focus();
		}, 1200);
	}
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="flex min-w-0 flex-col gap-3">
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
		{@render part()}
	</li>
{/snippet}

{#snippet list()}
	<div class="flex flex-col gap-3">
		<div class="flex items-center gap-2">
			<Input
				bind:value={query}
				oninput={() => (page = 1)}
				placeholder="Search clients"
				aria-label="Search clients"
				class="max-w-56"
			/>
			<span role="status" class="text-sm whitespace-nowrap text-muted-foreground tabular-nums">
				{formatCount(matches.length, clients.length, "clients")}
			</span>
			<Button variant="outline" class="ms-auto" onclick={reload}>Reload</Button>
		</div>
		<div class="overflow-hidden rounded-xl bg-card shadow-card">
			<TableView
				columns={listColumns}
				rows={paginateRows(sortRows(matches, sort), page, pageSize)}
				rowKey={(client) => client.id}
				rowHref={() => "#table-view-kinds"}
				rowClass={() => "group/row"}
				label="Clients"
				{loading}
				skeletonRows={pageSize}
				bind:sort
			>
				{#snippet head(column)}
					<span class={column.key === "arrow" ? "sr-only" : undefined}>{column.label}</span>
				{/snippet}
				{#snippet cell({ column, text }: TableCell<Client>)}
					{#if column.key === "arrow"}<RowArrow />{:else}{text}{/if}
				{/snippet}
				{#snippet empty()}
					<Empty.Root>
						<Empty.Header>
							<Empty.Media variant="icon"><MagnifyingGlass aria-hidden="true" /></Empty.Media>
							<Empty.Title>No client matches "{query}"</Empty.Title>
							<Empty.Description>Check the spelling, or search by city.</Empty.Description>
						</Empty.Header>
					</Empty.Root>
				{/snippet}
			</TableView>
			<Pagination {page} {pageSize} total={matches.length} onPageChange={(p) => (page = p)} />
		</div>
	</div>
{/snippet}

{#snippet ranking()}
	<div class="overflow-hidden rounded-xl bg-card shadow-card">
		<TableView
			columns={rankedColumns}
			rows={ranked}
			rowKey={(client) => client.id}
			rowHref={() => "#table-view-kinds"}
			label="Best clients"
			emptyLabel="New"
			fixed
			pageSize={4}
			bind:sort={rank}
		/>
	</div>
{/snippet}

{#snippet quote()}
	<SectionCard title="Quote lines" flush>
		<TableView
			columns={lineColumns}
			rows={sortRows(lines, lineSort)}
			rowKey={(line) => line.id}
			label="Quote lines"
			{footer}
			bind:sort={lineSort}
		>
			{#snippet rowMenu(line)}
				<ContextMenu.Item onclick={() => (lines = lines.filter((one) => one.id !== line.id))}>
					Remove line
				</ContextMenu.Item>
			{/snippet}
		</TableView>
	</SectionCard>
{/snippet}

{#snippet pickable()}
	<div class="overflow-hidden rounded-xl bg-card shadow-card">
		<TableView
			columns={short}
			rows={few}
			rowKey={(client) => client.id}
			label="Clients to email"
			selectable
			bind:selected
		/>
	</div>
{/snippet}

{#snippet groups()}
	<div class="overflow-hidden rounded-xl bg-card shadow-card">
		<TableView
			columns={short}
			rows={grouped}
			rowKey={(client) => client.id}
			label="Clients by size"
			group={sizeOf}
			collapsible
			bind:collapsed
		/>
	</div>
{/snippet}

{#snippet details()}
	<div class="overflow-hidden rounded-xl bg-card shadow-card">
		<TableView
			columns={short}
			rows={few}
			rowKey={(client) => client.id}
			label="Clients with details"
			onRowClick={(client) =>
				(open = open.includes(client.id)
					? open.filter((id) => id !== client.id)
					: [...open, client.id])
			}
			expanded={(client) => open.includes(client.id)}
		>
			{#snippet subRow(client)}
				<p class="text-muted-foreground">
					{client.projects === 1 ? "1 project" : `${client.projects} projects`} since March 2024.
				</p>
			{/snippet}
		</TableView>
	</div>
{/snippet}

{#snippet wide()}
	<div class="overflow-hidden rounded-xl bg-card shadow-card">
		<TableView
			columns={wideColumns}
			rows={few}
			rowKey={(client) => client.id}
			label="Clients, every column"
			selectable
			selected={new Set(["c2"])}
		/>
	</div>
{/snippet}

{#snippet fewer()}
	<div class="overflow-hidden rounded-xl bg-card shadow-card">
		<TableView
			columns={[name, { ...city, hideBelow: "sm" }, { ...projects, hideBelow: "sm" }, revenue]}
			rows={few}
			rowKey={(client) => client.id}
			label="Clients, fewer columns"
		/>
	</div>
{/snippet}

{#snippet long()}
	<div class="overflow-hidden rounded-xl bg-card shadow-card">
		<TableView
			columns={[name, city, projects, revenue]}
			rows={longRows}
			rowKey={(client) => client.id}
			label="Clients with long names"
		/>
	</div>
{/snippet}

{#snippet waiting()}
	<div class="overflow-hidden rounded-xl bg-card shadow-card">
		<TableView
			columns={[name, { ...city, hideBelow: "sm" }, revenue]}
			rows={few}
			rowKey={(client) => client.id}
			label="Clients, loading"
			selectable
			loading
			skeletonRows={3}
		/>
	</div>
{/snippet}

{#snippet none()}
	<div class="overflow-hidden rounded-xl bg-card shadow-card">
		<TableView
			columns={[name, revenue]}
			rows={[]}
			rowKey={(client) => client.id}
			label="Clients, none yet"
		>
			{#snippet empty()}
				<Empty.Root>
					<Empty.Header>
						<Empty.Media variant="icon"><UsersThree aria-hidden="true" /></Empty.Media>
						<Empty.Title>Add your first client</Empty.Title>
						<Empty.Description>Their projects and invoices share one page.</Empty.Description>
					</Empty.Header>
					<Empty.Content>
						<Button size="sm" href="#table-view-states">Add a client</Button>
					</Empty.Content>
				</Empty.Root>
			{/snippet}
		</TableView>
	</div>
{/snippet}

{#snippet failed()}
	<div
		bind:this={retried}
		role="group"
		aria-label="Clients, after a failed load"
		tabindex="-1"
		class="overflow-hidden rounded-xl bg-card shadow-card outline-none"
	>
		<TableView
			columns={[name, revenue]}
			rows={attempt === "done" ? few : []}
			rowKey={(client) => client.id}
			label="Clients, failed load"
			loading={attempt === "loading"}
			skeletonRows={3}
		>
			{#snippet empty()}
				<Alert.Root variant="destructive">
					<XCircle aria-hidden="true" />
					<Alert.Title>We couldn't load your clients</Alert.Title>
					<Alert.Description>
						<p>The connection dropped. Nothing is lost.</p>
						<Button size="sm" variant="outline" class="mt-2" onclick={retry}>Try again</Button>
					</Alert.Description>
				</Alert.Root>
			{/snippet}
		</TableView>
	</div>
{/snippet}

<div class="flex w-full max-w-3xl min-w-0 flex-col gap-12">
	<section id="table-view-kinds" class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(list, "A list", "Search it, sort it and turn the page. Each row is a link.")}
			{@render row(
				ranking,
				"A ranking",
				"The best comes first. A long name is cut, and you can point at it to read it all.",
			)}
			{@render row(
				quote,
				"With a total",
				"Right-click a line, or hold it on a phone, to remove it.",
			)}
			{@render row(
				pickable,
				"Rows you can pick",
				"A picked row turns grey. The top box picks them all.",
			)}
			{@render row(groups, "In groups", "Press a group's name to fold its rows.")}
			{@render row(details, "With details", "Press a row to read more under it.")}
		</ul>
	</section>

	<section id="table-view-states" class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(
				wide,
				"Wider than the screen",
				"The table scrolls sideways and the name stays in view.",
			)}
			{@render row(
				fewer,
				"Fewer columns on a phone",
				"The city and the projects leave on a small screen.",
			)}
			{@render row(long, "Long words", "A long name wraps and a long amount stays on one line.")}
			{@render row(waiting, "Loading", "Grey bars hold the place of the rows.")}
			{@render row(none, "No rows", "The headings stay and one button starts the list.")}
			{@render row(
				failed,
				"Failed to load",
				"It says what went wrong. Try again brings the rows back.",
			)}
		</ul>
	</section>
</div>
