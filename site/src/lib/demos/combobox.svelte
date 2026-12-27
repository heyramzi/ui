<script lang="ts">
	import type { Snippet } from "svelte";
	import { CaretDown } from "phosphor-svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import * as Command from "@heyramzi/ui/shadcn/command";
	import { fieldTriggerClass, SimpleField } from "@heyramzi/ui/shadcn/field";
	import * as Popover from "@heyramzi/ui/shadcn/popover";
	import * as Select from "@heyramzi/ui/shadcn/select";

	type Choice = { name: string; detail?: string };
	type Group = { heading?: string; choices: Choice[] };

	const uid = $props.id();

	const cities: Group[] = [
		{
			choices: [
				{ name: "Lisbon" },
				{ name: "Paris" },
				{ name: "London" },
				{ name: "New York" },
				{ name: "São Paulo" },
				{ name: "Tokyo" },
				{ name: "Sydney" },
			],
		},
	];
	const clients: Group[] = [
		{ heading: "Active", choices: [{ name: "Maison Clément" }, { name: "Harbour Coffee" }] },
		{ heading: "Past", choices: [{ name: "Studio Nord" }, { name: "Vale Bikes" }] },
	];
	const zones: Group[] = [
		{
			choices: [
				{ name: "Lisbon", detail: "9:00" },
				{ name: "Paris", detail: "10:00" },
				{ name: "New York", detail: "4:00" },
				{ name: "Tokyo", detail: "18:00" },
			],
		},
	];

	let picked = $state<Record<string, string>>({
		city: "Lisbon",
		client: "Harbour Coffee",
		zone: "Paris",
		focused: "Paris",
		disabled: "Tokyo",
		beside: "London",
	});
	let openId = $state("");
	let stage = $state("Brief");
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

<!-- A Popover holding a Command. Its trigger wears the field's own look. -->
{#snippet combobox(
	id: string,
	prompt: string,
	search: string,
	groups: Group[],
	extra: { disabled?: boolean; class?: string; "aria-label"?: string } = {},
)}
	{const value = $derived(picked[id])}
	<Popover.Root bind:open={() => openId === id, (open) => (openId = open ? id : "")}>
		<Popover.Trigger
			id="{uid}-{id}"
			role="combobox"
			data-placeholder={value ? undefined : ""}
			disabled={extra.disabled}
			aria-label={extra["aria-label"]}
			class={[fieldTriggerClass(), "w-full", extra.class]}
			onkeydown={(event) => {
				if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
				event.preventDefault();
				openId = id;
			}}
		>
			<span class="truncate">{value ?? prompt}</span>
			<CaretDown aria-hidden="true" />
		</Popover.Trigger>
		<Popover.Content align="start" class="w-(--bits-popover-anchor-width) min-w-52 p-0">
			<Command.Root {value} label={search}>
				<Command.Input placeholder={search} />
				<Command.List>
					<Command.Empty>Nothing by that name.</Command.Empty>
					{#each groups as { heading, choices } (heading)}
						<Command.Group {heading}>
							{#each choices as { name, detail } (name)}
								<Command.Item
									value={name}
									data-checked={value === name}
									onSelect={() => {
										picked[id] = name;
										openId = "";
									}}
								>
									<span class="min-w-0 flex-1 truncate">{name}</span>
									{#if detail}
										<span class="text-muted-foreground tabular-nums">{detail}</span>
									{/if}
								</Command.Item>
							{/each}
						</Command.Group>
					{/each}
				</Command.List>
			</Command.Root>
		</Popover.Content>
	</Popover.Root>
{/snippet}

{#snippet list()}
	<SimpleField label="Nearest city" for="{uid}-city">
		{@render combobox("city", "Pick a city", "Search cities", cities)}
	</SimpleField>
{/snippet}

{#snippet grouped()}
	<SimpleField label="Client" for="{uid}-client">
		{@render combobox("client", "Pick a client", "Search clients", clients)}
	</SimpleField>
{/snippet}

{#snippet detail()}
	<SimpleField label="Time zone" for="{uid}-zone">
		{@render combobox("zone", "Pick a time zone", "Search cities", zones)}
	</SimpleField>
{/snippet}

{#snippet placeholder()}
	<SimpleField label="Nearest city" for="{uid}-empty">
		{@render combobox("empty", "Pick a city", "Search cities", cities)}
	</SimpleField>
{/snippet}

<!-- The part's own focus classes, held on so the ring can be seen at rest. -->
{#snippet focused()}
	<SimpleField label="Nearest city" for="{uid}-focused">
		{@render combobox("focused", "Pick a city", "Search cities", cities, {
			class: "border-ring shadow-(--ring-focus)!",
		})}
	</SimpleField>
{/snippet}

{#snippet error()}
	<SimpleField
		label="Client"
		for="{uid}-error"
		error={picked.error ? undefined : "Pick who gets the invoice."}
	>
		{@render combobox("error", "Pick a client", "Search clients", clients)}
	</SimpleField>
{/snippet}

{#snippet disabled()}
	<SimpleField label="Nearest city" for="{uid}-disabled">
		{@render combobox("disabled", "Pick a city", "Search cities", cities, { disabled: true })}
	</SimpleField>
{/snippet}

{#snippet besideSelect()}
	<div class="grid grid-cols-2 gap-2">
		{@render combobox("beside", "Pick a city", "Search cities", cities, { "aria-label": "City" })}
		<Select.Root type="single" bind:value={stage}>
			<Select.Trigger class="w-full" aria-label="Project stage">{stage}</Select.Trigger>
			<Select.Content>
				<Select.Group>
					{#each ["Brief", "In progress", "Delivered"] as name (name)}
						<Select.Item value={name} label={name} />
					{/each}
				</Select.Group>
			</Select.Content>
		</Select.Root>
	</div>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(list, "List", "The list is long, so people type a few letters to find one.")}
			{@render row(grouped, "Groups", "Name each group when the list has more than one kind.")}
			{@render row(detail, "With a detail", "A second fact helps people choose, like the time.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(placeholder, "Placeholder", "Nothing is picked yet. It says what to pick.")}
			{@render row(
				focused,
				"Focused",
				"The ring shows where you are. The arrow keys open the list.",
			)}
			{@render row(error, "Error", "The message says how to fix it. Pick one and it goes away.")}
			{@render row(disabled, "Disabled", "It can't be used right now. Its label fades too.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="In place" />
		<ul class="flex flex-col gap-8">
			{@render row(
				besideSelect,
				"Beside a select",
				"They look the same closed. Use Select when the list is short.",
			)}
		</ul>
	</section>
</div>
