<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { SimpleField } from "@heyramzi/ui/shadcn/field";
	import { Input } from "@heyramzi/ui/shadcn/input";
	import * as NativeSelect from "@heyramzi/ui/shadcn/native-select";

	const uid = $props.id();

	const statuses = ["To do", "In progress", "Done"];
	const countries = {
		Europe: ["France", "Germany", "Portugal"],
		Americas: ["Brazil", "Canada", "United States"],
	};

	let status = $state("In progress");
	let term = $state("");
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

{#snippet statusOptions()}
	{#each statuses as name (name)}
		<NativeSelect.Option value={name}>{name}</NativeSelect.Option>
	{/each}
{/snippet}

{#snippet list()}
	<SimpleField label="Task status" for="{uid}-status">
		<NativeSelect.Root id="{uid}-status" class="w-full" bind:value={status}>
			{@render statusOptions()}
		</NativeSelect.Root>
	</SimpleField>
{/snippet}

{#snippet grouped()}
	<SimpleField label="Country" for="{uid}-country">
		<NativeSelect.Root id="{uid}-country" class="w-full" autocomplete="country-name">
			{#each Object.entries(countries) as [region, names] (region)}
				<NativeSelect.OptGroup label={region}>
					{#each names as name (name)}
						<NativeSelect.Option value={name}>{name}</NativeSelect.Option>
					{/each}
				</NativeSelect.OptGroup>
			{/each}
		</NativeSelect.Root>
	</SimpleField>
{/snippet}

{#snippet defaultSize()}
	<NativeSelect.Root class="w-full" aria-label="Task status" bind:value={status}>
		{@render statusOptions()}
	</NativeSelect.Root>
{/snippet}

{#snippet smallSize()}
	<NativeSelect.Root size="sm" aria-label="Task status" bind:value={status}>
		{@render statusOptions()}
	</NativeSelect.Root>
{/snippet}

{#snippet terms()}
	<NativeSelect.Option value="">Pick the terms</NativeSelect.Option>
	<NativeSelect.Option value="15">15 days</NativeSelect.Option>
	<NativeSelect.Option value="30">30 days</NativeSelect.Option>
{/snippet}

{#snippet placeholder()}
	<SimpleField label="Payment terms" for="{uid}-empty">
		<NativeSelect.Root id="{uid}-empty" class="w-full">
			{@render terms()}
		</NativeSelect.Root>
	</SimpleField>
{/snippet}

<!-- The part's own focus classes, held on so the ring can be seen at rest. -->
{#snippet focused()}
	<SimpleField label="Task status" for="{uid}-focused">
		<NativeSelect.Root
			id="{uid}-focused"
			class="w-full [&>select]:border-ring [&>select]:shadow-(--ring-focus)!"
		>
			{@render statusOptions()}
		</NativeSelect.Root>
	</SimpleField>
{/snippet}

{#snippet error()}
	<SimpleField
		label="Payment terms"
		for="{uid}-error"
		error={term ? undefined : "Pick when the client has to pay."}
	>
		<NativeSelect.Root id="{uid}-error" class="w-full" bind:value={term}>
			{@render terms()}
		</NativeSelect.Root>
	</SimpleField>
{/snippet}

{#snippet disabled()}
	<SimpleField label="Task status" for="{uid}-disabled">
		<NativeSelect.Root id="{uid}-disabled" class="w-full" value="Done" disabled>
			{@render statusOptions()}
		</NativeSelect.Root>
	</SimpleField>
{/snippet}

{#snippet besideInput()}
	<div class="flex gap-2">
		<Input autocomplete="off" aria-label="Task name" value="Send the moodboard" />
		<NativeSelect.Root class="shrink-0" aria-label="Task status" bind:value={status}>
			{@render statusOptions()}
		</NativeSelect.Root>
	</div>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(list, "List", "The browser draws the list, so a phone opens its own picker.")}
			{@render row(grouped, "Groups", "A long list is easier to scan in groups.")}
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
			{@render row(focused, "Focused", "The ring shows where you are.")}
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
</div>
