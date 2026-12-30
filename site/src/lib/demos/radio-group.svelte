<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import * as Field from "@heyramzi/ui/shadcn/field";
	import { Label } from "@heyramzi/ui/shadcn/label";
	import * as RadioGroup from "@heyramzi/ui/shadcn/radio-group";

	const uid = $props.id();

	const plans = [
		{ value: "monthly", title: "Monthly", hint: "€29 a month. Stop when you like." },
		{ value: "yearly", title: "Yearly", hint: "€290 a year, so 2 months are free." },
	];

	let reason = $state("");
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

{#snippet option(group: string, value: string, label: string, off = false)}
	<div class="flex items-center gap-2">
		<RadioGroup.Item {value} id="{uid}-{group}-{value}" disabled={off} />
		<Label for="{uid}-{group}-{value}" class="font-normal">{label}</Label>
	</div>
{/snippet}

{#snippet list()}
	<RadioGroup.Root value="week" aria-label="Send the report">
		{@render option("report", "day", "Every day")}
		{@render option("report", "week", "Every week")}
		{@render option("report", "month", "Every month")}
	</RadioGroup.Root>
{/snippet}

{#snippet inline()}
	<RadioGroup.Root value="eur" orientation="horizontal" aria-label="Currency" class="flex gap-5">
		{@render option("currency", "eur", "EUR")}
		{@render option("currency", "usd", "USD")}
		{@render option("currency", "gbp", "GBP")}
	</RadioGroup.Root>
{/snippet}

{#snippet described()}
	<RadioGroup.Root value="team" aria-label="Who can open the portal">
		{#each
			[
				{ value: "team", label: "Your team", hint: "Only people you invite." },
				{ value: "link", label: "Anyone with the link", hint: "They don't need to sign in." },
			] as { value, label, hint } (value)
		}
			<div class="flex items-start gap-2">
				<RadioGroup.Item
					{value}
					id="{uid}-access-{value}"
					aria-describedby="{uid}-access-{value}-hint"
					class="mt-0.5"
				/>
				<div class="flex flex-col gap-1">
					<Label for="{uid}-access-{value}" class="leading-5">{label}</Label>
					<p id="{uid}-access-{value}-hint" class="text-sm text-muted-foreground">{hint}</p>
				</div>
			</div>
		{/each}
	</RadioGroup.Root>
{/snippet}

{#snippet cards()}
	<RadioGroup.Root value="yearly" aria-label="Plan">
		{#each plans as { value, title, hint } (value)}
			<Field.Label for="{uid}-plan-{value}">
				<Field.Field orientation="horizontal">
					<Field.Content>
						<Field.Title>{title}</Field.Title>
						<Field.Description>{hint}</Field.Description>
					</Field.Content>
					<RadioGroup.Item {value} id="{uid}-plan-{value}" />
				</Field.Field>
			</Field.Label>
		{/each}
	</RadioGroup.Root>
{/snippet}

{#snippet none()}
	<RadioGroup.Root aria-label="Nothing picked yet">
		{@render option("none", "yes", "Yes")}
		{@render option("none", "no", "No")}
	</RadioGroup.Root>
{/snippet}

{#snippet picked()}
	<RadioGroup.Root value="yes" aria-label="One picked">
		{@render option("picked", "yes", "Yes")}
		{@render option("picked", "no", "No")}
	</RadioGroup.Root>
{/snippet}

{#snippet error()}
	<Field.Field data-invalid={!reason || undefined} class="gap-3">
		<RadioGroup.Root
			bind:value={reason}
			aria-label="Reason for the refund"
			aria-describedby={reason ? undefined : `${uid}-reason-error`}
		>
			{#each
				[
					["late", "It came too late"],
					["wrong", "It's the wrong one"],
				] as [value, label] (value)
			}
				<div class="flex items-center gap-2">
					<RadioGroup.Item {value} id="{uid}-reason-{value}" aria-invalid={!reason || undefined} />
					<Label for="{uid}-reason-{value}" class="font-normal">{label}</Label>
				</div>
			{/each}
		</RadioGroup.Root>
		{#if !reason}
			<Field.Error id="{uid}-reason-error" class="text-xs">Pick a reason.</Field.Error>
		{/if}
	</Field.Field>
{/snippet}

{#snippet disabled()}
	<RadioGroup.Root value="card" aria-label="Pay with">
		{@render option("pay", "card", "Card", true)}
		{@render option("pay", "transfer", "Bank transfer", true)}
	</RadioGroup.Root>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(list, "A list", "One pick out of a few, all in view. Past 6, use a select.")}
			{@render row(inline, "In a row", "Short words can share a line.")}
			{@render row(
				described,
				"With a hint",
				"The circle lines up with the first line of the text.",
			)}
			{@render row(cards, "In cards", "The whole card is the click target.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(none, "Nothing picked", "Hover one and its edge stands out more.")}
			{@render row(picked, "Picked", "The arrow keys move the pick up and down.")}
			{@render row(error, "Missing", "Each edge turns red. Pick one and the message goes.")}
			{@render row(disabled, "Disabled", "The words fade with the circle.")}
		</ul>
	</section>
</div>
