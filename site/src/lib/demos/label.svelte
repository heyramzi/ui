<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader, SectionLabel } from "@heyramzi/ui/components/section-header";
	import { Checkbox } from "@heyramzi/ui/shadcn/checkbox";
	import * as Field from "@heyramzi/ui/shadcn/field";
	import { Input } from "@heyramzi/ui/shadcn/input";
	import { Label } from "@heyramzi/ui/shadcn/label";
	import * as Select from "@heyramzi/ui/shadcn/select";
	import { Switch } from "@heyramzi/ui/shadcn/switch";

	const uid = $props.id();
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

{#snippet above()}
	<div class="flex flex-col gap-2">
		<Label for="{uid}-project">Project name</Label>
		<Input id="{uid}-project" autocomplete="off" value="Spring menu" />
	</div>
{/snippet}

{#snippet required()}
	<div class="flex flex-col gap-2">
		<Label for="{uid}-client" class="gap-1">
			Client<span aria-hidden="true" class="text-destructive-ink">*</span>
		</Label>
		<Input id="{uid}-client" autocomplete="organization" required value="Northwind Coffee" />
	</div>
{/snippet}

{#snippet optional()}
	<div class="flex flex-col gap-2">
		<Label for="{uid}-po">
			Purchase order<span class="font-normal text-muted-foreground">Optional</span>
		</Label>
		<Input id="{uid}-po" autocomplete="off" />
	</div>
{/snippet}

{#snippet hint()}
	<div class="flex flex-col gap-2">
		<Label for="{uid}-subdomain">Portal address</Label>
		<Input
			id="{uid}-subdomain"
			autocomplete="off"
			aria-describedby="{uid}-subdomain-hint"
			value="harbour-dental"
		/>
		<p id="{uid}-subdomain-hint" class="text-xs text-muted-foreground">
			Clients type this to open their portal.
		</p>
	</div>
{/snippet}

{#snippet mutedLabel()}
	<div class="flex flex-col gap-2">
		<Label for="{uid}-stage" variant="muted">Project stage</Label>
		<Select.Root type="single" bind:value={stage}>
			<Select.Trigger id="{uid}-stage" class="w-full" size="sm">{stage}</Select.Trigger>
			<Select.Content>
				<Select.Item value="Brief" />
				<Select.Item value="Client review" />
			</Select.Content>
		</Select.Root>
	</div>
{/snippet}

{#snippet disabledField()}
	<div class="flex flex-col gap-2">
		<Label for="{uid}-number">Invoice number</Label>
		<Input id="{uid}-number" autocomplete="off" disabled value="2027-014" />
	</div>
{/snippet}

{#snippet checkbox()}
	<div class="flex items-center gap-2">
		<Checkbox id="{uid}-copy" checked />
		<Label for="{uid}-copy">Send me a copy</Label>
	</div>
{/snippet}

{#snippet toggle()}
	<div class="flex items-center gap-2">
		<Switch id="{uid}-reminders" checked />
		<Label for="{uid}-reminders">Late invoice reminders</Label>
	</div>
{/snippet}

{#snippet disabledCheckbox()}
	<div class="flex items-center gap-2">
		<Checkbox id="{uid}-archive" disabled />
		<Label for="{uid}-archive">Archive when paid</Label>
	</div>
{/snippet}

{#snippet plain()}
	<div class="flex items-center gap-2">
		<Checkbox id="{uid}-terms" />
		<Label for="{uid}-terms">The client signed the quote</Label>
	</div>
{/snippet}

{#snippet simple()}
	<Field.Simple label="Billing email" for="{uid}-billing" description="Invoices go here.">
		<Input
			id="{uid}-billing"
			type="email"
			autocomplete="email"
			value="accounts@northwind.example"
		/>
	</Field.Simple>
{/snippet}

{#snippet muted()}
	<Field.Simple label="Hourly rate" for="{uid}-rate" labelVariant="muted">
		<Input id="{uid}-rate" inputmode="decimal" autocomplete="off" value="€95" />
	</Field.Simple>
{/snippet}

{#snippet field()}
	<Field.Field orientation="horizontal">
		<Field.Content>
			<Field.Label for="{uid}-digest">Weekly digest</Field.Label>
			<Field.Description>One email every Monday.</Field.Description>
		</Field.Content>
		<Switch id="{uid}-digest" checked />
	</Field.Field>
{/snippet}

{#snippet sectionLabel()}
	<div class="flex flex-col gap-2">
		<SectionLabel>Project team</SectionLabel>
		<p class="text-sm">Design, motion and print</p>
	</div>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Above a field" />
		<ul class="flex flex-col gap-8">
			{@render row(
				above,
				"Label",
				"It names the field. Click it and the cursor goes in the field.",
			)}
			{@render row(required, "Required", "Mark it when most of the form can stay empty.")}
			{@render row(optional, "Optional", "Mark it when most of the form must be filled.")}
			{@render row(
				hint,
				"With a hint",
				"The hint sits under the field, and a screen reader reads it too.",
			)}
			{@render row(mutedLabel, "Muted", "Small and grey, for a tight side panel.")}
			{@render row(disabledField, "Disabled", "The label fades with its field, by itself.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Beside a control" />
		<ul class="flex flex-col gap-8">
			{@render row(
				checkbox,
				"Checkbox",
				"The words are part of the target, so it's easy to click.",
			)}
			{@render row(toggle, "Switch", "Name the thing it turns on. Don't write “Turn on”.")}
			{@render row(disabledCheckbox, "Disabled", "The label fades with its control too.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Label, Field or SectionLabel?" />
		<ul class="flex flex-col gap-8">
			{@render row(plain, "Label", "One control and its name, with nothing else to say.")}
			{@render row(
				simple,
				"SimpleField",
				"A form field. It links the label, the hint and the error for you.",
			)}
			{@render row(muted, "SimpleField, muted label", "A small grey label for a tight side panel.")}
			{@render row(
				field,
				"Field",
				"You place the parts yourself, like a switch at the end of a row.",
			)}
			{@render row(sectionLabel, "SectionLabel", "It names a group. There's nothing to click.")}
		</ul>
	</section>
</div>
