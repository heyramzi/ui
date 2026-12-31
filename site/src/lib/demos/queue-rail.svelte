<script lang="ts">
	import type { Snippet } from "svelte";
	import { QueueRail, queueRailClass, RailRow } from "@heyramzi/ui/components/list-page";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { SegmentedFilter } from "@heyramzi/ui/components/segmented";
	import { Badge } from "@heyramzi/ui/shadcn/badge";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Input } from "@heyramzi/ui/shadcn/input";
	import * as Select from "@heyramzi/ui/shadcn/select";
	import { MagnifyingGlass, Plus, Tray } from "phosphor-svelte";

	type Stage = "draft" | "sent" | "won";
	type Quote = { id: string; client: string; title: string; stage: Stage; owner: string };

	const STAGES = [
		{ value: "draft", label: "Draft" },
		{ value: "sent", label: "Sent" },
		{ value: "won", label: "Won" },
	] as const;

	let quotes = $state<Quote[]>([
		{
			id: "q-2041",
			client: "Brightwell Legal",
			title: "Contract workflow",
			stage: "sent",
			owner: "Ramzi",
		},
		{
			id: "q-2040",
			client: "Acme Freight",
			title: "Onboarding automation",
			stage: "draft",
			owner: "Camille",
		},
		{
			id: "q-2039",
			client: "Vandenberghe, Oduya and Partners Structural Engineering",
			title: "Site reports, photo archive and the weekly safety summary",
			stage: "sent",
			owner: "Camille",
		},
		{
			id: "q-2037",
			client: "Atelier Morel",
			title: "Studio bookings",
			stage: "won",
			owner: "Ramzi",
		},
		{
			id: "q-2033",
			client: "Harbor Dental",
			title: "Recall campaign",
			stage: "sent",
			owner: "Camille",
		},
		{
			id: "q-2030",
			client: "Lund Bakery",
			title: "Wholesale orders",
			stage: "draft",
			owner: "Ramzi",
		},
	]);

	const finds = (quote: Quote, text: string) =>
		`${quote.client} ${quote.title}`.toLowerCase().includes(text.trim().toLowerCase());

	let search = $state("");
	let stage = $state<Stage>("sent");
	let openId = $state("q-2041");
	let visible = $derived(quotes.filter((q) => q.stage === stage && finds(q, search)));
	let counts = $derived(
		Object.fromEntries(
			STAGES.map(({ value }) => [value, quotes.filter((q) => q.stage === value).length]),
		),
	);

	let writing = $state(false);
	let client = $state("");
	function add(event: SubmitEvent) {
		event.preventDefault();
		if (!client.trim()) return;
		const id = `q-${2042 + quotes.length}`;
		quotes.unshift({ id, client: client.trim(), title: "New quote", stage: "draft", owner: "You" });
		stage = "draft";
		search = "";
		openId = id;
		client = "";
		writing = false;
	}

	let ownerSearch = $state("");
	let owner = $state("Everyone");
	let status = $state<"all" | Stage>("all");
	let ownerId = $state("q-2041");
	let owned = $derived(
		quotes.filter(
			(q) =>
				(owner === "Everyone" || q.owner === owner) &&
				(status === "all" || q.stage === status) &&
				finds(q, ownerSearch),
		),
	);

	let replies = $state<"new" | "waiting" | "all">("new");
	let replyId = $state("q-2033");
	let answered = $derived(replies === "waiting" ? [] : quotes.slice(replies === "new" ? 4 : 0));

	let leadId = $state("q-2040");

	let missing = $state("Zurich");
	let missed = $derived(quotes.filter((q) => finds(q, missing)));

	let frenchSearch = $state("");
	let frenchStage = $state("relire");
</script>

{#snippet card(part: Snippet, name: string, use: string)}
	<li class="grid items-start gap-x-8 gap-y-3 @xl:grid-cols-[20rem_minmax(0,1fr)]">
		<div class={["h-88 w-full max-w-80 min-w-0", queueRailClass]}>{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet rows(list: Quote[], current: string, pick: (id: string) => void)}
	{#each list as q (q.id)}
		<RailRow
			title={q.client}
			preview={q.title}
			selected={q.id === current}
			onclick={() => pick(q.id)}
		/>
	{/each}
{/snippet}

{#snippet full()}
	<QueueRail
		label="Quotes"
		action={writing ? undefined : newQuote}
		head={composer}
		bind:search
		searchPlaceholder="Search quotes"
		bind:stage
		stages={STAGES}
		{counts}
		stageAriaLabel="Filter by status"
		empty={
			visible.length
				? null
				: {
						icon: MagnifyingGlass,
						title: "No quote matches",
						description: "Try another name or another status.",
					}
		}
	>
		{@render rows(visible, openId, (id) => (openId = id))}
	</QueueRail>
{/snippet}

{#snippet newQuote()}
	<Button variant="ghost" size="sm" onclick={() => (writing = true)}>
		<Plus aria-hidden="true" class="size-3.5" />
		New quote
	</Button>
{/snippet}

{#snippet composer()}
	{#if writing}
		<form class="flex items-center gap-2" onsubmit={add}>
			<Input
				bind:value={client}
				size="sm"
				aria-label="Client name"
				placeholder="Client name"
				autofocus
			/>
			<Button type="submit" size="sm">Add</Button>
		</form>
	{/if}
{/snippet}

{#snippet own()}
	<QueueRail
		label="By owner"
		bind:search={ownerSearch}
		searchPlaceholder="Search quotes by client"
		empty={owned.length ? null : { icon: MagnifyingGlass, title: "No quote matches" }}
	>
		{#snippet filters()}
			<Select.Root type="single" bind:value={owner}>
				<Select.Trigger size="sm" class="w-full" aria-label="Owner">{owner}</Select.Trigger>
				<Select.Content>
					{#each ["Everyone", "Camille", "Ramzi"] as name (name)}
						<Select.Item value={name} label={name} />
					{/each}
				</Select.Content>
			</Select.Root>
			<SegmentedFilter
				bind:value={status}
				options={[{ value: "all", label: "All" }, ...STAGES]}
				ariaLabel="Status"
			/>
		{/snippet}
		{@render rows(owned, ownerId, (id) => (ownerId = id))}
	</QueueRail>
{/snippet}

{#snippet inbox()}
	<QueueRail
		label="Replies"
		bind:stage={replies}
		stages={[
			{ value: "new", label: "New", count: 2 },
			{ value: "waiting", label: "Waiting", count: 0 },
			{ value: "all", label: "All", count: 6 },
		]}
		stageAriaLabel="Filter replies"
		empty={
			answered.length
				? null
				: { icon: Tray, title: "Every reply is answered", description: "New ones land here." }
		}
	>
		{@render rows(answered, replyId, (id) => (replyId = id))}
	</QueueRail>
{/snippet}

{#snippet leads()}
	<QueueRail label="Leads">
		{#snippet action()}
			<Badge variant="outline" class="tabular-nums">3 to sort</Badge>
		{/snippet}
		{@render rows(quotes.slice(0, 3), leadId, (id) => (leadId = id))}
	</QueueRail>
{/snippet}

{#snippet nothing()}
	<QueueRail
		label="Clients"
		bind:search={missing}
		searchPlaceholder="Search clients"
		empty={
			missed.length
				? null
				: {
						icon: MagnifyingGlass,
						title: "No client matches",
						description: "Check the spelling, or clear the search.",
						actionLabel: "Clear the search",
						onAction: () => (missing = ""),
					}
		}
	>
		{@render rows(missed, "", () => {})}
	</QueueRail>
{/snippet}

{#snippet long()}
	<QueueRail
		label="Publications en attente de relecture"
		bind:search={frenchSearch}
		searchPlaceholder="Rechercher par client ou par réunion"
		bind:stage={frenchStage}
		stages={[
			{ value: "relire", label: "À relire", count: 12 },
			{ value: "planifie", label: "Planifié", count: 128 },
			{ value: "publie", label: "Publié", count: 1040 },
			{ value: "archive", label: "Archivé", count: 7 },
		]}
		max={3}
		moreLabel="Plus"
		stageAriaLabel="Filtrer par étape"
	>
		<RailRow
			title="Compte rendu de la réunion de lancement avec Vandenberghe, Oduya et associés"
			titleLines={2}
			preview="Ce que le client a décidé, et la suite"
			selected
		/>
	</QueueRail>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render card(
				full,
				"Search and stages",
				"The label, the search, the stages, then the rows. New quote opens a field above the search.",
			)}
			{@render card(
				own,
				"Your own filters",
				"Any other control goes under the search: here a menu of owners and a second strip.",
			)}
			{@render card(inbox, "Stages only", "A short list needs no search, so none is drawn.")}
			{@render card(
				leads,
				"Label and badge",
				"Nothing narrows this list, so the rows start at once.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render card(
				nothing,
				"No match",
				"The message takes the place of the rows, and the search stays where it was.",
			)}
			{@render card(
				long,
				"Long labels",
				"The stages that don't fit fold into a menu, and the picked one stays in view.",
			)}
		</ul>
	</section>
</div>
