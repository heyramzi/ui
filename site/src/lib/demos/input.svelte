<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Field, FieldLabel, SimpleField } from "@heyramzi/ui/shadcn/field";
	import { Input, SecretInput } from "@heyramzi/ui/shadcn/input";
	import * as InputGroup from "@heyramzi/ui/shadcn/input-group";
	import { Label } from "@heyramzi/ui/shadcn/label";
	import * as Select from "@heyramzi/ui/shadcn/select";
	import { Textarea } from "@heyramzi/ui/shadcn/textarea";
	import { MagnifyingGlass } from "phosphor-svelte";

	const uid = $props.id();

	const lines = $state([
		{ name: "Brand workshop", amount: "1,200.00" },
		{ name: "Logo design", amount: "3,450.00" },
		{ name: "Print samples", amount: "86.50" },
	]);
	const stages = ["Brief", "In progress", "Client review", "Delivered"];

	let email = $state("accounts@northwind");
	let stage = $state("Client review");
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

{#snippet text()}
	<SimpleField label="Client" for="{uid}-client">
		<Input id="{uid}-client" autocomplete="organization" value="Atelier Morel" />
	</SimpleField>
{/snippet}

{#snippet emailField()}
	<SimpleField label="Billing email" for="{uid}-email">
		<Input id="{uid}-email" type="email" autocomplete="email" value="accounts@northwind.example" />
	</SimpleField>
{/snippet}

{#snippet number()}
	<SimpleField label="Rounds of changes" for="{uid}-rounds">
		<Input id="{uid}-rounds" type="number" min="0" max="9" autocomplete="off" value={3} />
	</SimpleField>
{/snippet}

<!-- Text with a number keyboard: type="number" drops the trailing zeros that line the decimals up. -->
{#snippet amounts()}
	<div class="flex flex-col gap-2">
		{#each lines as line, index (line.name)}
			<div class="grid grid-cols-[minmax(0,1fr)_7rem] items-center gap-3">
				<Label for="{uid}-line-{index}" class="font-normal">{line.name}</Label>
				<Input
					id="{uid}-line-{index}"
					inputmode="decimal"
					autocomplete="off"
					class="text-right tabular-nums"
					bind:value={line.amount}
				/>
			</div>
		{/each}
	</div>
{/snippet}

{#snippet search()}
	<InputGroup.Root>
		<InputGroup.Addon><MagnifyingGlass aria-hidden="true" /></InputGroup.Addon>
		<InputGroup.Input
			type="search"
			autocomplete="off"
			aria-label="Search projects"
			placeholder="Search projects"
		/>
	</InputGroup.Root>
{/snippet}

{#snippet prefix()}
	<SimpleField label="Client website" for="{uid}-site">
		<InputGroup.Root>
			<InputGroup.Addon><InputGroup.Text>https://</InputGroup.Text></InputGroup.Addon>
			<InputGroup.Input id="{uid}-site" autocomplete="url" value="ateliermorel.example" />
		</InputGroup.Root>
	</SimpleField>
{/snippet}

{#snippet suffix()}
	<SimpleField label="Hourly rate" for="{uid}-rate">
		<InputGroup.Root>
			<InputGroup.Input
				id="{uid}-rate"
				inputmode="decimal"
				autocomplete="off"
				class="text-right tabular-nums"
				value="95.00"
			/>
			<InputGroup.Addon align="inline-end">
				<InputGroup.Text>€ per hour</InputGroup.Text>
			</InputGroup.Addon>
		</InputGroup.Root>
	</SimpleField>
{/snippet}

{#snippet password()}
	<SimpleField label="Portal password" for="{uid}-password">
		<SecretInput
			id="{uid}-password"
			autocomplete="new-password"
			revealLabel="Show the password"
			hideLabel="Hide the password"
			value="spring-menu-27"
		/>
	</SimpleField>
{/snippet}

{#snippet savedKey()}
	<div class="flex flex-col gap-2 text-sm">
		<p class="leading-snug font-medium">API key</p>
		<SecretInput variant="obfuscate" maskedLabel="API key, hidden" value="demo-key-for-the-page" />
	</div>
{/snippet}

{#snippet file()}
	<SimpleField label="Signed quote" for="{uid}-file">
		<Input id="{uid}-file" type="file" accept="application/pdf" autocomplete="off" />
	</SimpleField>
{/snippet}

{#snippet placeholder()}
	<SimpleField label="Project name" for="{uid}-empty">
		<Input id="{uid}-empty" autocomplete="off" placeholder="Spring menu" />
	</SimpleField>
{/snippet}

{#snippet filled()}
	<SimpleField label="Project name" for="{uid}-filled">
		<Input id="{uid}-filled" autocomplete="off" value="Harbour rebrand" />
	</SimpleField>
{/snippet}

<!-- The part's own focus classes, held on so the ring can be seen at rest. -->
{#snippet focused()}
	<SimpleField label="Project name" for="{uid}-focused">
		<Input
			id="{uid}-focused"
			autocomplete="off"
			class="border-ring shadow-(--ring-focus)!"
			value="Harbour rebrand"
		/>
	</SimpleField>
{/snippet}

{#snippet errorFocused()}
	<SimpleField
		label="Billing email"
		for="{uid}-error-focused"
		error="Add the end of the address, like .com."
	>
		<Input
			id="{uid}-error-focused"
			type="email"
			autocomplete="email"
			class="shadow-(--ring-focus-error)!"
			value="accounts@northwind"
		/>
	</SimpleField>
{/snippet}

{#snippet error()}
	<SimpleField
		label="Billing email"
		for="{uid}-error"
		error={/@.+\..+/.test(email) ? undefined : "Add the end of the address, like .com."}
	>
		<Input id="{uid}-error" type="email" autocomplete="email" bind:value={email} />
	</SimpleField>
{/snippet}

<!-- SimpleField can't fade its label, so this one is built from Field. -->
{#snippet disabled()}
	<Field class="gap-2" data-disabled="true">
		<FieldLabel for="{uid}-disabled">Discount code</FieldLabel>
		<Input id="{uid}-disabled" autocomplete="off" disabled value="SPRING10" />
	</Field>
{/snippet}

{#snippet readOnly()}
	<SimpleField label="Invoice number" for="{uid}-readonly">
		<Input id="{uid}-readonly" autocomplete="off" readonly value="2027-014" />
	</SimpleField>
{/snippet}

{#snippet defaultSize()}
	<Input autocomplete="off" aria-label="Project name" value="Harbour rebrand" />
{/snippet}

{#snippet smallSize()}
	<Input size="sm" autocomplete="off" aria-label="Task name" value="Send the moodboard" />
{/snippet}

{#snippet besideButton()}
	<form class="flex gap-2" onsubmit={(event) => event.preventDefault()}>
		<Input
			type="email"
			autocomplete="email"
			aria-label="Teammate's email"
			placeholder="name@studio.example"
		/>
		<Button type="submit">Invite</Button>
	</form>
{/snippet}

{#snippet oneLine()}
	<Input autocomplete="off" aria-label="Task name" value="Send the moodboard" />
{/snippet}

{#snippet textarea()}
	<Textarea
		autocomplete="off"
		aria-label="Project brief"
		value="A new menu and shop sign for the spring opening. The owner wants it warm and easy to read."
	/>
{/snippet}

{#snippet select()}
	<Select.Root type="single" bind:value={stage}>
		<Select.Trigger class="w-full" aria-label="Project stage">{stage}</Select.Trigger>
		<Select.Content>
			{#each stages as name (name)}<Select.Item value={name} label={name} />{/each}
		</Select.Content>
	</Select.Root>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(text, "Text", "A short answer on one line, like a name.")}
			{@render row(emailField, "Email", "A phone shows the @ key, and the browser can fill it in.")}
			{@render row(number, "Number", "A small count. The up and down keys change it by one.")}
			{@render row(
				amounts,
				"Amounts",
				"Figures line up on the right, so a column is easy to compare.",
			)}
			{@render row(
				search,
				"Search",
				"The icon says what it does. The field still needs a hidden name.",
			)}
			{@render row(prefix, "Prefix", "The start is always the same, so nobody types it.")}
			{@render row(suffix, "Suffix", "The unit sits after the number, so nobody has to guess it.")}
			{@render row(password, "Password", "SecretInput hides the value. The lock shows it.")}
			{@render row(savedKey, "Saved secret", "It proves a key is there. You can't edit it.")}
			{@render row(file, "File", "One file in a plain form. To drop several, use FileDropZone.")}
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
			{@render row(
				placeholder,
				"Placeholder",
				"An example of a good answer. It never replaces the label.",
			)}
			{@render row(filled, "Filled", "The text is stronger than a placeholder.")}
			{@render row(focused, "Focused", "The ring shows where you're typing.")}
			{@render row(error, "Error", "The message says how to fix it. Fix it here and it goes away.")}
			{@render row(errorFocused, "Error, focused", "The same ring, in red.")}
			{@render row(disabled, "Disabled", "It can't be used right now. A form doesn't send it.")}
			{@render row(readOnly, "Read-only", "You can select and copy it. A form still sends it.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="In place" />
		<ul class="flex flex-col gap-8">
			{@render row(
				besideButton,
				"Beside a button",
				"They're the same height, so leave the height alone.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Input, textarea or select?" />
		<ul class="flex flex-col gap-8">
			{@render row(oneLine, "Input", "The answer fits on one line.")}
			{@render row(textarea, "Textarea", "The answer is a sentence or more. It grows as you type.")}
			{@render row(select, "Select", "The answer is on a list you already know.")}
		</ul>
	</section>
</div>
