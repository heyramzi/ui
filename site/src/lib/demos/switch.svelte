<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import * as Field from "@heyramzi/ui/shadcn/field";
	import { Label } from "@heyramzi/ui/shadcn/label";
	import { Switch } from "@heyramzi/ui/shadcn/switch";

	const uid = $props.id();

	let main = $state(false);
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
		<Switch id="{uid}-reminders" checked />
		<Label for="{uid}-reminders">Send reminders</Label>
	</div>
{/snippet}

{#snippet settings()}
	<div class="flex flex-col gap-4 any-pointer-coarse:gap-6.5">
		<div class="flex items-center justify-between gap-4">
			<Label for="{uid}-comments">New comments</Label>
			<Switch id="{uid}-comments" checked />
		</div>
		<div class="flex items-center justify-between gap-4">
			<Label for="{uid}-files">New files</Label>
			<Switch id="{uid}-files" />
		</div>
	</div>
{/snippet}

{#snippet described()}
	<div class="flex items-start justify-between gap-4">
		<div class="flex flex-col gap-1">
			<Label for="{uid}-password" class="leading-5">Ask for a password</Label>
			<p id="{uid}-password-hint" class="text-sm text-pretty text-muted-foreground">
				Clients type it to open the portal.
			</p>
		</div>
		<Switch id="{uid}-password" aria-describedby="{uid}-password-hint" class="mt-px" />
	</div>
{/snippet}

{#snippet card()}
	<Field.Label for="{uid}-public">
		<Field.Field orientation="horizontal">
			<Field.Content>
				<Field.Title>Public page</Field.Title>
				<Field.Description>Clients open it with a link.</Field.Description>
			</Field.Content>
			<Switch id="{uid}-public" checked />
		</Field.Field>
	</Field.Label>
{/snippet}

{#snippet defaultSize()}
	<Switch aria-label="Default size" checked />
{/snippet}

{#snippet smallSize()}
	<div class="flex items-center gap-2">
		<Switch id="{uid}-voice" size="sm" checked />
		<Label for="{uid}-voice" variant="muted">Voice mode</Label>
	</div>
{/snippet}

{#snippet off()}
	<Switch aria-label="Off" />
{/snippet}

{#snippet on()}
	<Switch aria-label="On" checked />
{/snippet}

{#snippet error()}
	<Field.Field data-invalid={!main || undefined} class="gap-2">
		<div class="flex items-center gap-2">
			<Switch
				id="{uid}-main"
				bind:checked={main}
				aria-invalid={!main || undefined}
				aria-describedby={main ? undefined : `${uid}-main-error`}
			/>
			<Label for="{uid}-main">This is the tenant's main home</Label>
		</div>
		{#if !main}
			<Field.Error id="{uid}-main-error" class="text-xs">
				This lease only works for a main home.
			</Field.Error>
		{/if}
	</Field.Field>
{/snippet}

{#snippet disabled()}
	<div class="flex flex-col gap-3">
		<div class="flex items-center gap-2">
			<Switch id="{uid}-sms" disabled />
			<Label for="{uid}-sms">Text message</Label>
		</div>
		<div class="flex items-center gap-2">
			<Switch id="{uid}-email" checked disabled />
			<Label for="{uid}-email">Email</Label>
		</div>
	</div>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				one,
				"One setting",
				"The change happens at once. A click on the words works too.",
			)}
			{@render row(settings, "A settings list", "The switches line up on the right.")}
			{@render row(
				described,
				"With a hint",
				"The switch lines up with the first line of the text.",
			)}
			{@render row(card, "In a card", "The whole card is the click target.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Sizes" />
		<ul class="flex flex-col gap-8">
			{@render row(defaultSize, "Default, 18px", "In a form or on a settings page.")}
			{@render row(smallSize, "Small, 14px", "In a tight row, beside small text.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(off, "Off", "Hover it and the track stands out more.")}
			{@render row(on, "On", "The track fills with the accent.")}
			{@render row(error, "Error", "The edge turns red. Turn it on and the message goes.")}
			{@render row(disabled, "Disabled", "The words fade with the switch.")}
		</ul>
	</section>
</div>
