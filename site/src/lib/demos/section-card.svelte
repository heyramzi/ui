<script lang="ts">
	import type { Snippet } from "svelte";
	import { ArrowsClockwise, Plus, UsersThree } from "phosphor-svelte";
	import * as Field from "@heyramzi/ui/shadcn/field";
	import { EmptyState } from "@heyramzi/ui/components/list-page";
	import { SectionCard } from "@heyramzi/ui/components/section-card";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { TableView } from "@heyramzi/ui/components/table-view";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Input } from "@heyramzi/ui/shadcn/input";
	import * as Select from "@heyramzi/ui/shadcn/select";

	const uid = $props.id();
	const currencies = ["Euro", "Pound sterling", "US dollar"];
	const invoices = [
		{ number: "2027-014", client: "Harbour Bakery", total: "€1,840" },
		{ number: "2027-013", client: "Alder Trading", total: "€6,200" },
		{ number: "2027-012", client: "Oak and Sons Joinery", total: "€960" },
	];

	let name = $state("Brightwell Studio");
	let currency = $state("Euro");
	let saving = $state(false);
	let said = $state("");
	let guest = $state("");
	let prefix = $state("INV 2027");

	const prefixError = $derived(
		/\s/.test(prefix) ? "Take the space out, like INV-2027." : undefined,
	);

	function save() {
		saving = true;
		said = "";
		setTimeout(() => {
			saving = false;
			said = "We saved the name.";
		}, 900);
	}
</script>

{#snippet part(body: Snippet, title: string, use: string)}
	<li class="flex min-w-0 flex-col gap-3">
		<div class="text-sm">
			<p class="font-medium">{title}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
		{@render body()}
	</li>
{/snippet}

{#snippet settings()}
	<SectionCard title="General">
		{#snippet actions()}
			<Button size="sm" variant="outline" onclick={() => (name = "Brightwell Studio")}>
				Reset
			</Button>
		{/snippet}
		<div class="flex flex-col gap-5">
			<Field.Simple
				class="max-w-xl"
				label="Workspace name"
				for="{uid}-name"
				description="Clients see it on invoices and on the sign-in page."
			>
				<Input id="{uid}-name" autocomplete="organization" bind:value={name} />
				{#snippet action()}
					<Button loading={saving} disabled={name.trim() === ""} onclick={save}>Save</Button>
				{/snippet}
			</Field.Simple>
			<Field.Simple class="max-w-xl" label="Currency" for="{uid}-currency">
				<Select.Root type="single" bind:value={currency}>
					<Select.Trigger id="{uid}-currency" class="w-full">{currency}</Select.Trigger>
					<Select.Content>
						{#each currencies as option (option)}<Select.Item
								value={option}
								label={option}
							/>{/each}
					</Select.Content>
				</Select.Root>
			</Field.Simple>
			<p class="sr-only" role="status">{said}</p>
		</div>
	</SectionCard>
{/snippet}

{#snippet reading()}
	<SectionCard title="About this project">
		<p class="text-sm text-pretty">
			Harbour Bakery wants a new menu and a shop sign before the spring opening on 12 March. Ana
			leads it, and Tom takes the photos.
		</p>
	</SectionCard>
{/snippet}

{#snippet table()}
	<SectionCard title="Last invoices" flush>
		{#snippet actions()}
			<Button size="sm" variant="ghost"><Plus aria-hidden="true" /> New invoice</Button>
		{/snippet}
		<TableView
			label="Last invoices"
			columns={[
				{ key: "number", label: "Number" },
				{ key: "client", label: "Client" },
				{ key: "total", label: "Total", numeric: true },
			]}
			rows={invoices}
			rowKey={(row) => row.number}
		/>
	</SectionCard>
{/snippet}

{#snippet header()}
	<div class="flex flex-col gap-4">
		<SectionHeader
			title="Team"
			count={12}
			countLabel="people"
			description="Everyone who can open this workspace."
		>
			{#snippet actions()}
				<Button size="sm" variant="outline"><Plus aria-hidden="true" /> Invite</Button>
			{/snippet}
		</SectionHeader>
		<SectionHeader title="Waiting for an answer" count={3} countLabel="people" level={3} />
	</div>
{/snippet}

{#snippet empty()}
	<SectionCard title="Guests">
		<p class="text-sm" role="status">{guest && `${guest} can see the project now.`}</p>
		{#if !guest}
			<EmptyState
				icon={UsersThree}
				title="Invite a client to see their project"
				actionLabel="Invite Harbour Bakery"
				onAction={() => (guest = "Harbour Bakery")}
				size="sm"
			/>
		{/if}
	</SectionCard>
{/snippet}

{#snippet invalid()}
	<SectionCard title="Numbering">
		<Field.Simple class="max-w-xl" label="Invoice prefix" for="{uid}-prefix" error={prefixError}>
			<Input id="{uid}-prefix" autocomplete="off" bind:value={prefix} />
			{#snippet action()}<Button disabled={Boolean(prefixError)}>Save</Button>{/snippet}
		</Field.Simple>
	</SectionCard>
{/snippet}

{#snippet long()}
	<div class="max-w-90">
		<SectionCard title="Invoices sent to aldertradinginternationalholdingsandpartners.example">
			{#snippet actions()}
				<span class="text-xs whitespace-nowrap text-muted-foreground">128 lines</span>
				<Button size="sm" variant="outline">
					<ArrowsClockwise aria-hidden="true" /> Check again
				</Button>
			{/snippet}
			<p class="text-sm">The last one left on 3 March.</p>
		</SectionCard>
	</div>
{/snippet}

<div class="flex w-full max-w-2xl min-w-0 flex-col gap-12">
	<section class="flex min-w-0 flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex min-w-0 flex-col gap-10">
			{@render part(
				settings,
				"Settings",
				"The button sits at the field's height. Empty the name and it fades.",
			)}
			{@render part(reading, "Reading", "A title and some words, with nothing to click.")}
			{@render part(
				table,
				"A table inside",
				"The table runs edge to edge, and the card frames it.",
			)}
			{@render part(
				header,
				"A header with no card",
				"It opens a group of cards, or a part inside one.",
			)}
		</ul>
	</section>

	<section class="flex min-w-0 flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex min-w-0 flex-col gap-10">
			{@render part(empty, "Empty", "It says what to do first.")}
			{@render part(invalid, "Error in a row", "Fix the prefix and the message goes.")}
			{@render part(
				long,
				"A long title",
				"The title breaks, and the buttons drop to a line of their own.",
			)}
		</ul>
	</section>
</div>
