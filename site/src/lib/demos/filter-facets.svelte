<script lang="ts">
	import type { Snippet } from "svelte";
	import { FilterFacets, type FilterFacet } from "@heyramzi/ui/components/list-page";
	import { Flag } from "@heyramzi/ui/components/flag";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { ForkKnife, Scales, Storefront, Tooth, Truck } from "phosphor-svelte";

	const clients = [
		{ name: "Brightwell Legal", industry: "legal", language: "en", stage: "active" },
		{ name: "Acme Freight", industry: "freight", language: "en", stage: "lead" },
		{ name: "Atelier Morel", industry: "retail", language: "fr", stage: "active" },
		{ name: "Lund Bakery", industry: "food", language: "de", stage: "past" },
		{ name: "Harbor Dental", industry: "health", language: "en", stage: "active" },
	];

	let industries = $state<string[]>([]);
	let languages = $state<string[]>(["en"]);
	let stage = $state<string | null>(null);
	let owners = $state<string[]>([]);

	const flip = (list: string[], value: string) =>
		list.includes(value) ? list.filter((one) => one !== value) : [...list, value];

	let facets = $derived<FilterFacet[]>([
		{
			id: "industry",
			label: "Industry",
			options: [
				{ value: "legal", label: "Legal", icon: Scales },
				{ value: "freight", label: "Freight", icon: Truck },
				{ value: "retail", label: "Retail", icon: Storefront },
				{ value: "food", label: "Food and drink", icon: ForkKnife },
				{ value: "health", label: "Health", icon: Tooth },
			],
			selected: industries,
			onToggle: (value) => (industries = flip(industries, value)),
		},
		{
			id: "language",
			label: "Language",
			options: [
				{ value: "en", label: "English" },
				{ value: "fr", label: "French" },
				{ value: "de", label: "German" },
			],
			selected: languages,
			onToggle: (value) => (languages = flip(languages, value)),
		},
		{
			id: "stage",
			label: "Stage",
			variant: "radio",
			options: [
				{ value: "lead", label: "Lead" },
				{ value: "active", label: "Active" },
				{ value: "past", label: "Past" },
			],
			selected: stage ? [stage] : [],
			onToggle: (value) => (stage = stage === value ? null : value),
		},
	]);

	let owner = $derived<FilterFacet[]>([
		{
			id: "owner",
			label: "Owner",
			options: [
				{ value: "camille", label: "Camille" },
				{ value: "ramzi", label: "Ramzi" },
			],
			selected: owners,
			onToggle: (value) => (owners = flip(owners, value)),
		},
	]);

	let found = $derived(
		clients.filter(
			(client) =>
				(!industries.length || industries.includes(client.industry)) &&
				(!languages.length || languages.includes(client.language)) &&
				(!stage || stage === client.stage),
		),
	);

	function clear() {
		industries = [];
		languages = [];
		stage = null;
	}
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-start gap-x-8 gap-y-3 @2xl:grid-cols-[20rem_minmax(0,1fr)]">
		<div class="w-full max-w-80 min-w-0">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet several()}
	<div class="flex flex-col items-start gap-3">
		<FilterFacets label="Filters" {facets} onClear={clear} clearLabel="Clear all">
			{#snippet mark(option, facet)}
				{#if facet.id === "language"}<Flag language={option.value} />{/if}
			{/snippet}
		</FilterFacets>
		<ul aria-label="Clients" class="flex flex-col gap-1 text-sm">
			{#each found as client (client.name)}
				<li>{client.name}</li>
			{:else}
				<li class="text-muted-foreground">No client matches.</li>
			{/each}
		</ul>
	</div>
{/snippet}

{#snippet one()}
	<FilterFacets label="Owner" facets={owner} />
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				several,
				"Several facets",
				"Pick what to filter by, then the values. What's on shows beside each facet's name.",
			)}
			{@render row(one, "One facet", "The menu opens on its values, with no list before them.")}
		</ul>
	</section>
</div>
