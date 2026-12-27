<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Checkbox } from "@heyramzi/ui/shadcn/checkbox";
	import * as Field from "@heyramzi/ui/shadcn/field";
	import { Label } from "@heyramzi/ui/shadcn/label";

	const uid = $props.id();

	/** Under a thumb the rows stand 44px apart, or one box's tap area covers the next. */
	const LIST = "flex flex-col gap-3 any-pointer-coarse:gap-7";

	const pages = ["Home", "Menu", "Opening hours"];
	let picked = $state(["Home", "Menu"]);
	const all = $derived(picked.length === pages.length);

	let agreed = $state(false);

	const pick = (page: string, on: boolean) =>
		(picked = on ? [...picked, page] : picked.filter((one) => one !== page));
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

{#snippet one()}
	<div class="flex items-center gap-2">
		<Checkbox id="{uid}-copy" checked />
		<Label for="{uid}-copy">Send me a copy</Label>
	</div>
{/snippet}

{#snippet described()}
	<div class="flex items-start gap-2">
		<Checkbox id="{uid}-remind" aria-describedby="{uid}-remind-hint" class="mt-0.5" />
		<div class="flex flex-col gap-1">
			<Label for="{uid}-remind" class="leading-5">Remind the client</Label>
			<p id="{uid}-remind-hint" class="text-sm text-pretty text-muted-foreground">
				We email them 3 days before the invoice is due.
			</p>
		</div>
	</div>
{/snippet}

{#snippet group()}
	<div role="group" aria-label="Pages to publish" class={LIST}>
		<div class="flex items-center gap-2">
			<Checkbox
				id="{uid}-all"
				bind:checked={() => all, (on) => (picked = on ? [...pages] : [])}
				bind:indeterminate={() => picked.length > 0 && !all, () => {}}
			/>
			<Label for="{uid}-all">Every page</Label>
		</div>
		{#each pages as page, i (page)}
			<div class="flex items-center gap-2 pl-6">
				<Checkbox
					id="{uid}-page-{i}"
					bind:checked={() => picked.includes(page), (on) => pick(page, on)}
				/>
				<Label for="{uid}-page-{i}" class="font-normal">{page}</Label>
			</div>
		{/each}
	</div>
{/snippet}

{#snippet card()}
	<Field.Label for="{uid}-weekly">
		<Field.Field orientation="horizontal">
			<Checkbox id="{uid}-weekly" checked />
			<Field.Content>
				<Field.Title>Weekly report</Field.Title>
				<Field.Description>Every Monday at 9:00.</Field.Description>
			</Field.Content>
		</Field.Field>
	</Field.Label>
{/snippet}

{#snippet off()}
	<Checkbox aria-label="Off" />
{/snippet}

{#snippet on()}
	<Checkbox aria-label="On" checked />
{/snippet}

{#snippet some()}
	<Checkbox aria-label="Some of the list" indeterminate />
{/snippet}

{#snippet error()}
	<Field.Field data-invalid={!agreed || undefined} class="gap-2">
		<div class="flex items-center gap-2">
			<Checkbox
				id="{uid}-terms"
				bind:checked={agreed}
				aria-invalid={!agreed || undefined}
				aria-describedby={agreed ? undefined : `${uid}-terms-error`}
			/>
			<Label for="{uid}-terms">I accept the terms</Label>
		</div>
		{#if !agreed}
			<Field.Error id="{uid}-terms-error" class="text-xs">
				Accept the terms to send the contract.
			</Field.Error>
		{/if}
	</Field.Field>
{/snippet}

{#snippet disabled()}
	<div class={LIST}>
		<div class="flex items-center gap-2">
			<Checkbox id="{uid}-sms" disabled />
			<Label for="{uid}-sms">Text message</Label>
		</div>
		<div class="flex items-center gap-2">
			<Checkbox id="{uid}-email" checked disabled />
			<Label for="{uid}-email">Email</Label>
		</div>
	</div>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(one, "One choice", "A click on the words ticks the box too.")}
			{@render row(described, "With a hint", "The box lines up with the first line of the text.")}
			{@render row(group, "A list", "The top box shows a dash when only some are ticked.")}
			{@render row(card, "In a card", "The whole card is the click target.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(off, "Off", "Hover it and the edge stands out more.")}
			{@render row(on, "On", "The box fills. Hover it and the fill softens.")}
			{@render row(some, "Some", "A dash means only part of a list is ticked.")}
			{@render row(error, "Missing", "The edge turns red. Tick it and the message goes.")}
			{@render row(disabled, "Disabled", "The words fade with the box.")}
		</ul>
	</section>
</div>
