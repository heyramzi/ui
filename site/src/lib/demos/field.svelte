<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Checkbox } from "@heyramzi/ui/shadcn/checkbox";
	import * as Field from "@heyramzi/ui/shadcn/field";
	import { Input } from "@heyramzi/ui/shadcn/input";
	import * as RadioGroup from "@heyramzi/ui/shadcn/radio-group";
	import * as Select from "@heyramzi/ui/shadcn/select";
	import { Switch } from "@heyramzi/ui/shadcn/switch";
	import { Textarea } from "@heyramzi/ui/shadcn/textarea";

	const uid = $props.id();

	const plans = [
		{ value: "monthly", title: "Monthly", hint: "€29 a month. Stop when you like." },
		{ value: "yearly", title: "Yearly", hint: "€290 a year, so 2 months are free." },
	];
	const countries = ["Belgium", "France", "Portugal", "Spain"];

	let country = $state("France");
	let email = $state("accounts@northwind");
	let address = $state("HD");

	const emailError = $derived(
		/@.+\..+/.test(email) ? undefined : "Add the end of the address, like .com.",
	);
	const addressErrors = $derived([
		...(address.length < 4 ? [{ message: "Use 4 letters or more." }] : []),
		...(/[A-Z]/.test(address) ? [{ message: "Use small letters only." }] : []),
	]);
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

{#snippet stacked()}
	<Field.Field>
		<Field.Label for="{uid}-brief">Project brief</Field.Label>
		<Textarea
			id="{uid}-brief"
			autocomplete="off"
			aria-describedby="{uid}-brief-hint"
			value="A new menu and shop sign for the spring opening."
		/>
		<Field.Description id="{uid}-brief-hint">
			Say what you need and when. <a href="#{uid}-brief">Read a good example</a>.
		</Field.Description>
	</Field.Field>
{/snippet}

{#snippet beside()}
	<Field.Field orientation="horizontal">
		<Field.Content>
			<Field.Label for="{uid}-reminders">Late invoice reminders</Field.Label>
			<Field.Description id="{uid}-reminders-hint">
				We email the client 3 days after the due date.
			</Field.Description>
		</Field.Content>
		<Switch id="{uid}-reminders" aria-describedby="{uid}-reminders-hint" checked />
	</Field.Field>
{/snippet}

{#snippet before()}
	<Field.Field orientation="horizontal">
		<Checkbox id="{uid}-copy" checked aria-describedby="{uid}-copy-hint" />
		<Field.Content>
			<Field.Label for="{uid}-copy">Send me a copy</Field.Label>
			<Field.Description id="{uid}-copy-hint">It goes to team@studio.example.</Field.Description>
		</Field.Content>
	</Field.Field>
{/snippet}

{#snippet cards()}
	<Field.Set>
		<Field.Legend variant="label">Plan</Field.Legend>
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
	</Field.Set>
{/snippet}

{#snippet set()}
	<Field.Set>
		<Field.Legend>Billing address</Field.Legend>
		<Field.Description>We print it on every invoice.</Field.Description>
		<Field.Group>
			<Field.Field>
				<Field.Label for="{uid}-street">Street</Field.Label>
				<Input
					id="{uid}-street"
					autocomplete="billing street-address"
					value="14 rue des Archives, 3rd floor, door on the left"
				/>
			</Field.Field>
			<div class="grid grid-cols-2 gap-4">
				<Field.Field>
					<Field.Label for="{uid}-city">City</Field.Label>
					<Input id="{uid}-city" autocomplete="billing address-level2" value="Paris" />
				</Field.Field>
				<Field.Field>
					<Field.Label for="{uid}-country">Country</Field.Label>
					<Select.Root type="single" bind:value={country}>
						<Select.Trigger id="{uid}-country" class="w-full">{country}</Select.Trigger>
						<Select.Content>
							{#each countries as name (name)}<Select.Item value={name} label={name} />{/each}
						</Select.Content>
					</Select.Root>
				</Field.Field>
			</div>
		</Field.Group>
	</Field.Set>
{/snippet}

{#snippet separated()}
	<Field.Group>
		<Field.Field>
			<Field.Label for="{uid}-code">Portal code</Field.Label>
			<Input id="{uid}-code" autocomplete="off" value="harbour-2027" />
		</Field.Field>
		<Field.Separator>or</Field.Separator>
		<Field.Field>
			<Field.Label for="{uid}-login">Work email</Field.Label>
			<Input id="{uid}-login" type="email" autocomplete="email" value="ines@harbour.example" />
		</Field.Field>
	</Field.Group>
{/snippet}

{#snippet error()}
	<Field.Field data-invalid={emailError ? true : undefined}>
		<Field.Label for="{uid}-email">Billing email</Field.Label>
		<Input
			id="{uid}-email"
			type="email"
			autocomplete="email"
			aria-invalid={emailError ? true : undefined}
			aria-describedby={emailError ? `${uid}-email-error` : undefined}
			bind:value={email}
		/>
		{#if emailError}
			<Field.Error id="{uid}-email-error">{emailError}</Field.Error>
		{/if}
	</Field.Field>
{/snippet}

{#snippet errors()}
	<Field.Field data-invalid={addressErrors.length ? true : undefined}>
		<Field.Label for="{uid}-address">Portal address</Field.Label>
		<Input
			id="{uid}-address"
			autocomplete="off"
			aria-invalid={addressErrors.length ? true : undefined}
			aria-describedby={addressErrors.length ? `${uid}-address-error` : undefined}
			bind:value={address}
		/>
		<Field.Error id="{uid}-address-error" errors={addressErrors} />
	</Field.Field>
{/snippet}

{#snippet disabled()}
	<Field.Group>
		<Field.Field>
			<Field.Label for="{uid}-number">Invoice number</Field.Label>
			<Input
				id="{uid}-number"
				autocomplete="off"
				disabled
				aria-describedby="{uid}-number-hint"
				value="2027-014"
			/>
			<Field.Description id="{uid}-number-hint">
				The invoice is sent, so its number stays.
			</Field.Description>
		</Field.Field>
		<Field.Field orientation="horizontal">
			<Field.Content>
				<Field.Label for="{uid}-auto">Automatic payment</Field.Label>
				<Field.Description id="{uid}-auto-hint">Add a bank account first.</Field.Description>
			</Field.Content>
			<Switch id="{uid}-auto" disabled aria-describedby="{uid}-auto-hint" />
		</Field.Field>
	</Field.Group>
{/snippet}

{#snippet disabledCard()}
	<Field.Label for="{uid}-express">
		<Field.Field orientation="horizontal">
			<Checkbox id="{uid}-express" disabled />
			<Field.Content>
				<Field.Title>Express delivery</Field.Title>
				<Field.Description>It isn't open in Portugal yet.</Field.Description>
			</Field.Content>
		</Field.Field>
	</Field.Label>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				stacked,
				"Label, control, hint",
				"The usual order. A link in the hint is underlined.",
			)}
			{@render row(
				beside,
				"Switch beside its words",
				"The words keep the left edge, so a list of switches lines up.",
			)}
			{@render row(before, "Checkbox before its words", "The box sits on the first line.")}
			{@render row(cards, "Choice cards", "The whole card is the click target.")}
			{@render row(
				set,
				"A set of fields",
				"The legend names them all, and a screen reader says it.",
			)}
			{@render row(separated, "Two ways in", "A line with a word says that one of them is enough.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(error, "Error", "The message says how to fix it. Fix it here and it goes away.")}
			{@render row(errors, "Several errors", "Each one goes as you fix it.")}
			{@render row(
				disabled,
				"Disabled",
				"The label fades with the control. The hint stays readable, because it says why.",
			)}
			{@render row(disabledCard, "Disabled card", "The title fades with the box.")}
		</ul>
	</section>
</div>
