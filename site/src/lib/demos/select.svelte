<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { SimpleField } from "@heyramzi/ui/shadcn/field";
	import { Input } from "@heyramzi/ui/shadcn/input";
	import * as NativeSelect from "@heyramzi/ui/shadcn/native-select";
	import * as Select from "@heyramzi/ui/shadcn/select";

	const uid = $props.id();

	const stages = ["Brief", "In progress", "Client review", "Delivered"];
	const team = [
		{ role: "Design", people: ["Ana Costa", "Leo Martin"] },
		{ role: "Print", people: ["Sam Weber"] },
	];
	const rates = [
		{ name: "Design", price: "€95" },
		{ name: "Motion", price: "€120" },
		{ name: "Print follow-up", price: "€70" },
	];
	const formats = [{ name: "PDF" }, { name: "PNG" }, { name: "Source files", disabled: true }];

	let stage = $state("Client review");
	let owner = $state("Ana Costa");
	let rate = $state("Design");
	let format = $state("PDF");
	let small = $state("In progress");
	let late = $state("");
	let beside = $state("Brief");
	let short = $state("Delivered");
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

{#snippet stageList()}
	<Select.Content>
		<Select.Group>
			{#each stages as name (name)}<Select.Item value={name} label={name} />{/each}
		</Select.Group>
	</Select.Content>
{/snippet}

{#snippet list()}
	<SimpleField label="Project stage" for="{uid}-stage">
		<Select.Root type="single" name="stage" bind:value={stage}>
			<Select.Trigger id="{uid}-stage" class="w-full">{stage}</Select.Trigger>
			{@render stageList()}
		</Select.Root>
	</SimpleField>
{/snippet}

{#snippet grouped()}
	<SimpleField label="Project lead" for="{uid}-lead">
		<Select.Root type="single" bind:value={owner}>
			<Select.Trigger id="{uid}-lead" class="w-full">{owner}</Select.Trigger>
			<Select.Content>
				{#each team as { role, people }, index (role)}
					{#if index > 0}<Select.Separator />{/if}
					<Select.Group>
						<Select.GroupHeading>{role}</Select.GroupHeading>
						{#each people as name (name)}<Select.Item value={name} label={name} />{/each}
					</Select.Group>
				{/each}
			</Select.Content>
		</Select.Root>
	</SimpleField>
{/snippet}

{#snippet detail()}
	<SimpleField label="Kind of work" for="{uid}-work">
		<Select.Root type="single" bind:value={rate}>
			<Select.Trigger id="{uid}-work" class="w-full">{rate}</Select.Trigger>
			<Select.Content>
				<Select.Group>
					{#each rates as { name, price } (name)}
						<Select.Item value={name} label={name}>
							<span class="min-w-0 flex-1 truncate">{name}</span>
							<span class="text-muted-foreground tabular-nums">{price}</span>
						</Select.Item>
					{/each}
				</Select.Group>
			</Select.Content>
		</Select.Root>
	</SimpleField>
{/snippet}

{#snippet oneOff()}
	<SimpleField label="File format" for="{uid}-format">
		<Select.Root type="single" bind:value={format}>
			<Select.Trigger id="{uid}-format" class="w-full">{format}</Select.Trigger>
			<Select.Content>
				<Select.Group>
					{#each formats as { name, disabled } (name)}
						<Select.Item value={name} label={name} {disabled} />
					{/each}
				</Select.Group>
			</Select.Content>
		</Select.Root>
	</SimpleField>
{/snippet}

{#snippet defaultSize()}
	<Select.Root type="single" bind:value={stage}>
		<Select.Trigger class="w-full" aria-label="Project stage">{stage}</Select.Trigger>
		{@render stageList()}
	</Select.Root>
{/snippet}

{#snippet smallSize()}
	<Select.Root type="single" bind:value={small}>
		<Select.Trigger size="sm" aria-label="Task stage">{small}</Select.Trigger>
		{@render stageList()}
	</Select.Root>
{/snippet}

{#snippet placeholder()}
	<SimpleField label="Project stage" for="{uid}-empty">
		<Select.Root type="single">
			<Select.Trigger id="{uid}-empty" class="w-full">
				<Select.Value placeholder="Pick a stage" />
			</Select.Trigger>
			{@render stageList()}
		</Select.Root>
	</SimpleField>
{/snippet}

<!-- The part's own focus classes, held on so the ring can be seen at rest. -->
{#snippet focused()}
	<SimpleField label="Project stage" for="{uid}-focused">
		<Select.Root type="single" value="Brief">
			<Select.Trigger id="{uid}-focused" class="w-full border-ring shadow-(--ring-focus)!">
				Brief
			</Select.Trigger>
			{@render stageList()}
		</Select.Root>
	</SimpleField>
{/snippet}

{#snippet error()}
	<SimpleField
		label="Why is it late?"
		for="{uid}-error"
		error={late ? undefined : "Pick a reason, so the client knows."}
	>
		<Select.Root type="single" bind:value={late}>
			<Select.Trigger id="{uid}-error" class="w-full">
				<Select.Value placeholder="Pick a reason" />
			</Select.Trigger>
			<Select.Content>
				<Select.Group>
					{#each ["Waiting for photos", "Waiting for the client", "The printer is late"] as reason (reason)}
						<Select.Item value={reason} label={reason} />
					{/each}
				</Select.Group>
			</Select.Content>
		</Select.Root>
	</SimpleField>
{/snippet}

{#snippet disabled()}
	<SimpleField label="Project stage" for="{uid}-disabled">
		<Select.Root type="single" value="Delivered" disabled>
			<Select.Trigger id="{uid}-disabled" class="w-full">Delivered</Select.Trigger>
			{@render stageList()}
		</Select.Root>
	</SimpleField>
{/snippet}

{#snippet besideInput()}
	<div class="flex gap-2">
		<Input autocomplete="off" aria-label="Project name" value="Spring menu" />
		<Select.Root type="single" bind:value={beside}>
			<Select.Trigger class="w-36 shrink-0" aria-label="Project stage">{beside}</Select.Trigger>
			{@render stageList()}
		</Select.Root>
	</div>
{/snippet}

{#snippet ours()}
	<Select.Root type="single" bind:value={short}>
		<Select.Trigger class="w-full" aria-label="Project stage">{short}</Select.Trigger>
		{@render stageList()}
	</Select.Root>
{/snippet}

{#snippet native()}
	<NativeSelect.Root class="w-full" aria-label="Country" autocomplete="country-name">
		{#each ["Belgium", "France", "Germany", "Portugal", "Spain"] as country (country)}
			<NativeSelect.Option value={country}>{country}</NativeSelect.Option>
		{/each}
	</NativeSelect.Root>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(list, "List", "A few choices, and only one is right.")}
			{@render row(grouped, "Groups", "Name each group when the list has more than one kind.")}
			{@render row(detail, "With a detail", "A second fact helps people choose, like a price.")}
			{@render row(oneOff, "One choice off", "It stays in the list, so people know it exists.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Sizes" />
		<ul class="flex flex-col gap-8">
			{@render row(defaultSize, "Default, 32px", "In a form. A finger gets 44px.")}
			{@render row(smallSize, "Small, 28px", "In a toolbar or a dense row. A finger gets 40px.")}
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
				besideInput,
				"Beside an input",
				"They're the same height with a mouse and with a finger.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Select or native select?" />
		<ul class="flex flex-col gap-8">
			{@render row(ours, "Select", "A short list that looks the same everywhere.")}
			{@render row(
				native,
				"NativeSelect",
				"A long list people know, like countries. Phones open their own picker.",
			)}
		</ul>
	</section>
</div>
