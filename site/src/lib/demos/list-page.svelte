<script lang="ts">
	import type { Snippet } from "svelte";
	import {
		DetailHeader,
		DetailPanel,
		DetailStack,
		EmptyState,
		FilterItem,
		FilterPopover,
		filterSectionClass,
		GroupedList,
		ListPageShell,
		MasterDetail,
		NoticeBar,
		PrevNext,
		queueRailClass,
		queueRailWidth,
		RailBody,
		RailHead,
		RailRow,
		ToolbarSearch,
	} from "@heyramzi/ui/components/list-page";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { SegmentedFilter } from "@heyramzi/ui/components/segmented";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Skeleton } from "@heyramzi/ui/shadcn/skeleton";
	import { StatusBadge } from "@heyramzi/ui/status";
	import {
		DotsThree,
		Funnel,
		MagnifyingGlass,
		Plus,
		SlidersHorizontal,
		Tray,
		WarningCircle,
	} from "phosphor-svelte";

	type Status = "draft" | "sent" | "won";
	type Quote = {
		id: string;
		client: string;
		title: string;
		status: Status;
		owner: string;
		lines: [string, number][];
	};

	const STATUS = {
		draft: { label: "Draft", tone: "neutral" },
		sent: { label: "Sent", tone: "info" },
		won: { label: "Won", tone: "success" },
	} as const;
	const ORDER: Status[] = ["draft", "sent", "won"];

	const quotes: Quote[] = [
		{
			id: "q-2041",
			client: "Brightwell Legal",
			title: "Contract workflow",
			status: "sent",
			owner: "Ramzi",
			lines: [
				["Audit and scoping", 1800],
				["Clause library", 2400],
				["Contract templates", 1900],
				["Approval steps", 1700],
				["Signature and filing", 1450],
				["Import of 640 old contracts", 2200],
				["Renewal reminders", 900],
				["Two training sessions", 800],
				["Handover", 1200],
			],
		},
		{
			id: "q-2040",
			client: "Acme Freight",
			title: "Onboarding automation",
			status: "draft",
			owner: "Camille",
			lines: [
				["Intake form", 1400],
				["Welcome sequence", 2800],
			],
		},
		{
			id: "q-2039",
			client: "Vandenberghe, Oduya and Partners Structural Engineering",
			title: "Site reports, photo archive and the weekly safety summary for 14 sites",
			status: "sent",
			owner: "Camille",
			lines: [
				["Mobile report form with photos, signatures and an offline mode", 6400],
				["Weekly safety summary", 2100],
			],
		},
		{
			id: "q-2037",
			client: "Atelier Morel",
			title: "Studio bookings",
			status: "won",
			owner: "Ramzi",
			lines: [
				["Calendar sync", 3600],
				["Deposit payments", 5400],
				["Reminders", 3600],
			],
		},
		{
			id: "q-2033",
			client: "Harbor Dental",
			title: "Recall campaign",
			status: "sent",
			owner: "Camille",
			lines: [
				["Patient list cleanup", 950],
				["Recall emails", 2000],
			],
		},
		{
			id: "q-2030",
			client: "Lund Bakery",
			title: "Wholesale orders",
			status: "draft",
			owner: "Ramzi",
			lines: [
				["Order form", 1600],
				["Delivery rounds", 2300],
			],
		},
	];

	const money = new Intl.NumberFormat("en-US", {
		style: "currency",
		currency: "EUR",
		maximumFractionDigits: 0,
	});
	const total = (q: Quote) => q.lines.reduce((sum, [, amount]) => sum + amount, 0);

	let query = $state("");
	let status = $state<"all" | Status>("all");
	let owner = $state("all");
	let order = $state<"newest" | "total">("newest");
	let selectedId = $state(quotes[0].id);

	let visible = $derived(
		quotes
			.filter(
				(q) =>
					(status === "all" || q.status === status) &&
					(owner === "all" || q.owner === owner) &&
					`${q.client} ${q.title}`.toLowerCase().includes(query.trim().toLowerCase()),
			)
			.sort((a, b) => (order === "total" ? total(b) - total(a) : 0)),
	);
	let selected = $derived(visible.find((q) => q.id === selectedId) ?? visible[0]);

	let drafts = $state(0);

	// A long history, built from the six clients, for the list that scrolls.
	const history = Array.from({ length: 200 }, (_, i) => ({
		id: `h-${i}`,
		client: quotes[i % quotes.length].client,
		number: `Q-${2040 - i}`,
	}));
	let historyId = $state("h-0");

	let failed = $state(true);
	let retrying = $state(false);
	let old = $state(true);
	let fewId = $state(quotes[0].id);
	function retry() {
		retrying = true;
		setTimeout(() => {
			retrying = false;
			failed = false;
		}, 900);
	}
</script>

{#snippet kind(part: Snippet, name: string, use: string)}
	<li class="flex flex-col gap-3">
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
		{@render part()}
	</li>
{/snippet}

{#snippet state(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[20rem_minmax(0,1fr)]">
		<div class={["h-72", queueRailClass]}>
			{@render part()}
		</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet page()}
	<div class="flex h-140 flex-col overflow-hidden rounded-xl border border-border bg-background">
		<ListPageShell
			maxWidth={false}
			fillHeight
			isEmpty={visible.length === 0}
			emptyState={{
				icon: MagnifyingGlass,
				title: "No quote matches",
				description: "Try another name or clear the filters.",
				actionLabel: "Clear filters",
				onAction: () => {
					query = "";
					status = "all";
					owner = "all";
				},
			}}
		>
			{#snippet search()}
				<ToolbarSearch
					bind:value={query}
					label="Search quotes"
					placeholder="Search quotes"
					class="w-56 max-w-full"
				/>
			{/snippet}
			{#snippet filters()}
				<FilterPopover
					label="Filter"
					icon={Funnel}
					count={owner === "all" ? 0 : 1}
					onClear={() => (owner = "all")}
					clearLabel="Clear all"
				>
					<p class={filterSectionClass()}>Owner</p>
					{#each ["all", "Ramzi", "Camille"] as value (value)}
						<FilterItem variant="radio" checked={owner === value} onclick={() => (owner = value)}>
							{value === "all" ? "Anyone" : value}
						</FilterItem>
					{/each}
				</FilterPopover>
			{/snippet}
			{#snippet tabs()}
				<SegmentedFilter
					options={[
						{ value: "all", label: "All" },
						{ value: "draft", label: "Draft" },
						{ value: "sent", label: "Sent" },
						{ value: "won", label: "Won" },
					]}
					bind:value={status}
					ariaLabel="Status"
					block={false}
				/>
			{/snippet}
			{#snippet rightActions()}
				<FilterPopover label="Display" icon={SlidersHorizontal} align="end">
					<p class={filterSectionClass()}>Order</p>
					{#each ["newest", "total"] as const as value (value)}
						<FilterItem variant="radio" checked={order === value} onclick={() => (order = value)}>
							{value === "newest" ? "Newest first" : "Largest total"}
						</FilterItem>
					{/each}
				</FilterPopover>
				<Button
					size="sm"
					class="group-data-[fold=3]/toolbar:aspect-square group-data-[fold=3]/toolbar:px-0"
				>
					<Plus aria-hidden="true" class="size-4" weight="bold" />
					<span class="group-data-[fold=3]/toolbar:sr-only">New quote</span>
				</Button>
			{/snippet}
			{#snippet content()}
				<div class="min-h-0 flex-1">
					<MasterDetail
						pad={false}
						railWidth={queueRailWidth}
						railClass={queueRailClass}
						detailClass="overflow-y-auto"
						backLabel="All quotes"
					>
						{#snippet rail()}
							<RailHead label={visible.length === 1 ? "1 quote" : `${visible.length} quotes`} />
							<RailBody>
								{#each visible as q (q.id)}
									<RailRow
										title={q.client}
										selected={q.id === selected?.id}
										onclick={() => (selectedId = q.id)}
										preview={q.title}
										meta={[q.owner, money.format(total(q))]}
									>
										{#snippet trailing()}
											<StatusBadge tone={STATUS[q.status].tone}>
												{STATUS[q.status].label}
											</StatusBadge>
										{/snippet}
									</RailRow>
								{/each}
							</RailBody>
						{/snippet}
						{#snippet detail()}
							{#if selected}
								<DetailStack>
									<DetailHeader
										title={selected.client}
										meta={[selected.title, selected.id, selected.owner]}
									>
										{#snippet badge()}
											<StatusBadge tone={STATUS[selected.status].tone}>
												{STATUS[selected.status].label}
											</StatusBadge>
										{/snippet}
										{#snippet corner()}
											<PrevNext
												ids={visible.map((q) => q.id)}
												current={selected.id}
												onSelect={(id) => (selectedId = id)}
												previousLabel="Previous quote"
												nextLabel="Next quote"
											/>
										{/snippet}
									</DetailHeader>
									<DetailPanel label="Lines" pad={false}>
										{#each selected.lines as [item, amount] (item)}
											<div class="flex gap-4 border-t border-border px-4 py-3 text-sm">
												<span class="min-w-0">{item}</span>
												<span class="ms-auto tabular-nums">{money.format(amount)}</span>
											</div>
										{/each}
										<div class="flex gap-4 border-t border-border px-4 py-3 text-sm font-medium">
											<span>Total</span>
											<span class="ms-auto tabular-nums">{money.format(total(selected))}</span>
										</div>
									</DetailPanel>
								</DetailStack>
							{/if}
						{/snippet}
					</MasterDetail>
				</div>
			{/snippet}
		</ListPageShell>
	</div>
{/snippet}

{#snippet grouped()}
	<GroupedList
		groups={ORDER}
		getKey={(group) => group}
		getCount={(group) =>
			quotes.filter((q) => q.status === group).length + (group === "draft" ? drafts : 0)}
		defaultCollapsed={["won"]}
		onAdd={() => (drafts += 1)}
		addLabel="Add a quote"
	>
		{#snippet header(group)}
			<span class="truncate text-sm font-medium">{STATUS[group].label}</span>
		{/snippet}
		{#snippet actions(group)}
			<Button
				variant="ghost"
				size="sm"
				icon
				class="text-muted-foreground"
				aria-label="More for {STATUS[group].label}"
			>
				<DotsThree aria-hidden="true" weight="bold" />
			</Button>
		{/snippet}
		{#snippet rows(group)}
			{#if group === "draft"}
				{#each { length: drafts }, i (i)}
					{@render line("New quote", 0)}
				{/each}
			{/if}
			{#each quotes.filter((q) => q.status === group) as q (q.id)}
				{@render line(q.client, total(q))}
			{/each}
		{/snippet}
	</GroupedList>
{/snippet}

{#snippet line(name: string, amount: number)}
	<div
		class="flex min-h-8 items-center gap-4 border-t border-border px-4 text-sm first:border-t-0 any-pointer-coarse:min-h-11"
	>
		<span class="min-w-0 truncate">{name}</span>
		<span class="ms-auto text-muted-foreground tabular-nums">{money.format(amount)}</span>
	</div>
{/snippet}

{#snippet blank()}
	<div class="grid gap-4 @2xl:grid-cols-3">
		<div class="rounded-xl border border-border bg-muted/40 p-2">
			<EmptyState
				surface="card"
				icon={Tray}
				title="Pick a quote"
				description="Its lines and total open here."
			/>
		</div>
		<div class="grid rounded-xl border border-border bg-card">
			<EmptyState
				size="sm"
				icon={MagnifyingGlass}
				title="No quote matches"
				description="Clear the filter to see every quote."
			/>
		</div>
		<EmptyState surface="dashed" icon={Tray} title="No quotes yet">
			{#snippet actions()}
				<Button size="sm"><Plus aria-hidden="true" class="size-4" weight="bold" />New quote</Button>
				<Button size="sm" variant="outline">Import</Button>
			{/snippet}
		</EmptyState>
	</div>
{/snippet}

{#snippet long()}
	<RailHead label="200 quotes" />
	<RailBody>
		{#each history as q (q.id)}
			<RailRow
				title={q.client}
				selected={q.id === historyId}
				onclick={() => (historyId = q.id)}
				meta={[q.number, "2026"]}
			/>
		{/each}
	</RailBody>
{/snippet}

{#snippet single()}
	<RailHead label="1 quote" />
	<RailBody>
		<RailRow
			title="Vandenberghe, Oduya and Partners Structural Engineering"
			titleLines={2}
			preview="Site reports, photo archive and the weekly safety summary for 14 sites"
			meta={["Camille Vandenberghe-Laurent, account manager for Belgium", "€8,500"]}
			selected
			onclick={() => {}}
		>
			{#snippet trailing()}
				<StatusBadge tone="info">Sent</StatusBadge>
			{/snippet}
		</RailRow>
	</RailBody>
{/snippet}

{#snippet none()}
	<RailHead label="Quotes" />
	<RailBody>
		<EmptyState
			size="sm"
			class="h-full"
			icon={Tray}
			title="No quotes yet"
			description="A quote shows here once you write one."
		>
			{#snippet actions()}
				<Button size="sm" variant="outline">New quote</Button>
			{/snippet}
		</EmptyState>
	</RailBody>
{/snippet}

{#snippet skeletons()}
	<RailBody>
		{#each { length: 4 }, i (i)}
			<div class="flex flex-col gap-2.5 px-3 py-3.5">
				<Skeleton class={["h-3.5", i % 2 ? "w-2/5" : "w-3/5"]} />
				<Skeleton class={["h-3", i % 2 ? "w-3/4" : "w-1/2"]} />
			</div>
		{/each}
	</RailBody>
{/snippet}

{#snippet loading()}
	<RailHead label="Quotes" />
	{@render skeletons()}
{/snippet}

{#snippet broken()}
	<RailHead label="Quotes" />
	{#if retrying}
		{@render skeletons()}
	{:else}
		<RailBody>
			{#if failed}
				<EmptyState
					size="sm"
					class="h-full"
					icon={WarningCircle}
					title="The quotes didn't load"
					description="Check your connection, then try again."
				>
					{#snippet actions()}
						<Button size="sm" variant="outline" onclick={retry}>Try again</Button>
					{/snippet}
				</EmptyState>
			{:else}
				{@render few()}
			{/if}
		</RailBody>
	{/if}
{/snippet}

{#snippet few()}
	{#each quotes.slice(0, 3) as q (q.id)}
		<RailRow
			title={q.client}
			preview={q.title}
			selected={q.id === fewId}
			onclick={() => (fewId = q.id)}
		/>
	{/each}
{/snippet}

{#snippet stale()}
	<RailHead label="Quotes">
		{#if old}
			<NoticeBar tone="warning">
				New quotes are missing.
				{#snippet actions()}
					<Button size="sm" variant="outline" onclick={() => (old = false)}>Reload</Button>
				{/snippet}
			</NoticeBar>
		{/if}
	</RailHead>
	<RailBody>{@render few()}</RailBody>
{/snippet}

<div class="@container flex w-full max-w-4xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-10">
			{@render kind(
				page,
				"List and detail",
				"Pick a row and its record opens beside it. Under 1024px the record takes the whole width, with a way back.",
			)}
			{@render kind(
				grouped,
				"Grouped list",
				"Each group folds, shows its count and has its own add button.",
			)}
			{@render kind(
				blank,
				"Empty messages",
				"One fills a panel, a small one fits a list, and a dashed one takes a whole section.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render state(long, "200 rows", "The rows scroll and fade under the head.")}
			{@render state(
				single,
				"Long name",
				"The name takes two lines, then stops. The total stays whole.",
			)}
			{@render state(none, "No rows", "The message says what goes here, with one way to start.")}
			{@render state(loading, "Loading", "Grey rows hold the place until the list arrives.")}
			{@render state(
				broken,
				"Failed",
				"The message says what went wrong. Try again brings the list.",
			)}
			{@render state(
				stale,
				"Out of date",
				"The last load failed, so a bar says it over the rows you already have.",
			)}
		</ul>
	</section>
</div>
