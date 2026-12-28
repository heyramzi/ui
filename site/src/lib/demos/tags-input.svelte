<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { TagsInput } from "@heyramzi/ui/components/tags-input";

	const tools = ["Airtable", "Docusign", "Make", "QuickBooks", "SharePoint", "Supabase", "Zapier"];

	let used = $state(["Docusign", "SharePoint"]);
	let sectors = $state(["Dental care"]);
	let domains = $state(["harbour-dental.example", "northwind.example"]);
	let none = $state<string[]>([]);
	let long = $state([
		"Brand workshop",
		"Shop sign for the spring opening on rue des Archives",
		"Menu",
		"Print samples",
		"Website",
	]);
	let full = $state(["Ines Duarte", "Tom Keller"]);
	const locked = ["Airtable", "Make"];
	const kept = ["Airtable"];
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[20rem_minmax(0,1fr)]">
		<div class="w-full max-w-80 min-w-0">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

<!-- Its place is a row of facts, so the name sits beside it, as on a client's page. -->
{#snippet fact(name: string, tags: Snippet)}
	<div class="grid grid-cols-[6rem_minmax(0,1fr)] gap-3 text-sm">
		<span class="py-1 text-muted-foreground any-pointer-coarse:py-3">{name}</span>
		{@render tags()}
	</div>
{/snippet}

{#snippet pick()}
	<TagsInput
		value={used}
		options={tools}
		label="Tools"
		labels={{ add: "Add a tool" }}
		onValueChange={(next) => {
			used = next;
		}}
	/>
{/snippet}

{#snippet closed()}
	<TagsInput
		value={sectors}
		options={["Dental care", "Food and drink", "Property", "Retail"]}
		allowCreate={false}
		label="Sectors"
		labels={{ add: "Add a sector", none: "Pick one from the list" }}
		onValueChange={(next) => {
			sectors = next;
		}}
	/>
{/snippet}

{#snippet free()}
	<TagsInput
		free
		value={domains}
		label="Client domains"
		labels={{ add: "acme.example" }}
		onValueChange={(next) => {
			domains = next;
		}}
	/>
{/snippet}

{#snippet empty()}
	<TagsInput
		value={none}
		options={tools}
		label="Tools of a new client"
		labels={{ add: "Add a tool" }}
		onValueChange={(next) => {
			none = next;
		}}
	/>
{/snippet}

{#snippet wrapped()}
	<TagsInput
		value={long}
		options={["Packaging", "Photo shoot"]}
		label="Services"
		onValueChange={(next) => {
			long = next;
		}}
	/>
{/snippet}

{#snippet limit()}
	<TagsInput
		value={full}
		options={["Ines Duarte", "Lea Martin", "Tom Keller"]}
		max={2}
		label="Reviewers"
		labels={{ max: "2 at most" }}
		onValueChange={(next) => {
			full = next;
		}}
	/>
{/snippet}

{#snippet refused()}
	<TagsInput
		value={kept}
		options={tools}
		label="Tools of a closed project"
		labels={{ failed: "The project is closed, so its tools stay." }}
		onValueChange={() => {
			throw new Error("closed");
		}}
	/>
{/snippet}

{#snippet disabled()}
	<TagsInput
		value={locked}
		options={tools}
		disabled
		label="Tools, locked"
		onValueChange={() => {}}
	/>
{/snippet}

{#snippet pickRow()}{@render fact("Tools", pick)}{/snippet}
{#snippet closedRow()}{@render fact("Sector", closed)}{/snippet}
{#snippet freeRow()}{@render fact("Domains", free)}{/snippet}
{#snippet emptyRow()}{@render fact("Tools", empty)}{/snippet}
{#snippet wrappedRow()}{@render fact("Services", wrapped)}{/snippet}
{#snippet limitRow()}{@render fact("Reviewers", limit)}{/snippet}
{#snippet refusedRow()}{@render fact("Tools", refused)}{/snippet}
{#snippet disabledRow()}{@render fact("Tools", disabled)}{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				pickRow,
				"Pick or create",
				"Click it and type. The list shows the tags in use, and its last row makes a new one.",
			)}
			{@render row(closedRow, "Pick only", "The list is fixed, so a new word is never added.")}
			{@render row(
				freeRow,
				"Free text",
				"There's no list. A space, a comma or Enter ends a tag, and you can paste many at once.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(emptyRow, "Empty", "It says what to add. Hover it and it fills in.")}
			{@render row(wrappedRow, "Many tags", "They wrap, and a long one is cut short.")}
			{@render row(limitRow, "Full", "Open it. You can type again once you take a tag off.")}
			{@render row(
				refusedRow,
				"Refused",
				"Add or remove a tag. The list goes back, and the message says why.",
			)}
			{@render row(disabledRow, "Disabled", "The tags fade, and a click does nothing.")}
		</ul>
	</section>
</div>
