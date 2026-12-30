<script lang="ts">
	import type { Snippet } from "svelte";
	// First, because the page reads its Usage line from the first import.
	import { SimpleField } from "@heyramzi/ui/shadcn/field";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Input } from "@heyramzi/ui/shadcn/input";
	import * as InputGroup from "@heyramzi/ui/shadcn/input-group";
	import { Label } from "@heyramzi/ui/shadcn/label";
	import * as RadioGroup from "@heyramzi/ui/shadcn/radio-group";
	import * as Select from "@heyramzi/ui/shadcn/select";
	import { Textarea } from "@heyramzi/ui/shadcn/textarea";

	const uid = $props.id();

	const stages = ["Brief", "In progress", "Client review", "Delivered"];
	const people = ["Ines Duarte", "Tom Keller"];

	let stage = $state("Client review");
	let owner = $state("");
	let send = $state("");
	let email = $state("team@");

	let invitee = $state("");
	let invited = $state("");
	const ready = $derived(/@.+\..+/.test(invitee));

	function invite() {
		if (!ready) return;
		invited = invitee;
		invitee = "";
		// The button goes grey and would drop the focus, so the next address can be typed at once.
		document.getElementById(`${uid}-invite`)?.focus();
	}

	const emailError = $derived(
		/@.+\..+/.test(email) ? undefined : "Add the end of the address, like studio.example.",
	);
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

{#snippet plain()}
	<SimpleField label="Project name" for="{uid}-name">
		<Input id="{uid}-name" autocomplete="off" value="Harbour rebrand" />
	</SimpleField>
{/snippet}

{#snippet hint()}
	<SimpleField
		label="Project brief"
		for="{uid}-brief"
		description="Say what you need, who it's for and when you want to see it. The team reads it before the first call."
	>
		<Textarea
			id="{uid}-brief"
			autocomplete="off"
			value="A new menu and shop sign for the spring opening."
		/>
	</SimpleField>
{/snippet}

{#snippet select()}
	<SimpleField label="Project stage" for="{uid}-stage" description="The client sees it too.">
		<Select.Root type="single" bind:value={stage}>
			<Select.Trigger id="{uid}-stage" class="w-full">{stage}</Select.Trigger>
			<Select.Content>
				{#each stages as name (name)}<Select.Item value={name} label={name} />{/each}
			</Select.Content>
		</Select.Root>
	</SimpleField>
{/snippet}

{#snippet unit()}
	<SimpleField label="Hourly rate" for="{uid}-rate" description="Before tax.">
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

{#snippet options(group: string, invalid = false)}
	{#each
		[
			["email", "By email"],
			["portal", "In the client portal"],
		] as [value, label] (value)
	}
		<div class="flex items-center gap-2">
			<RadioGroup.Item {value} id="{uid}-{group}-{value}" aria-invalid={invalid || undefined} />
			<Label for="{uid}-{group}-{value}" class="font-normal">{label}</Label>
		</div>
	{/each}
{/snippet}

{#snippet several()}
	<SimpleField label="Where we send reports" description="You can change it later.">
		<RadioGroup.Root value="portal" aria-label="Where we send reports">
			{@render options("reports")}
		</RadioGroup.Root>
	</SimpleField>
{/snippet}

{#snippet button()}
	<SimpleField label="Portal link" for="{uid}-link" description="Anyone with the link can open it.">
		<Input
			id="{uid}-link"
			autocomplete="off"
			readonly
			value="studio.example/portal/harbour-dental-lisbon"
		/>
		{#snippet action()}<Button variant="outline" href="#{uid}-link">Open</Button>{/snippet}
	</SimpleField>
{/snippet}

{#snippet waiting()}
	<form
		onsubmit={(event) => {
			event.preventDefault();
			invite();
		}}
	>
		<SimpleField label="Invite someone" for="{uid}-invite" description="They get one email.">
			<Input
				id="{uid}-invite"
				type="email"
				autocomplete="off"
				placeholder="name@studio.example"
				bind:value={invitee}
			/>
			{#snippet action()}<Button type="submit" disabled={!ready}>Invite</Button>{/snippet}
		</SimpleField>
		<p role="status" class="text-xs text-muted-foreground not-empty:mt-1.5">
			{invited ? `We invited ${invited}.` : ""}
		</p>
	</form>
{/snippet}

{#snippet muted()}
	<SimpleField label="Invoice note" for="{uid}-note" labelVariant="muted">
		<Input id="{uid}-note" size="sm" autocomplete="off" value="Thank you for the quick reply." />
	</SimpleField>
{/snippet}

<!-- The input's own focus classes, held on so the ring can be seen at rest. -->
{#snippet focused()}
	<SimpleField label="Project name" for="{uid}-focused" description="The client sees it too.">
		<Input
			id="{uid}-focused"
			autocomplete="off"
			class="border-ring shadow-(--ring-focus)! outline-2 -outline-offset-1 outline-ring outline-solid"
			value="Harbour rebrand"
		/>
	</SimpleField>
{/snippet}

{#snippet error()}
	<SimpleField
		label="Email"
		for="{uid}-email"
		description="We reply within a day."
		error={emailError}
	>
		<Input id="{uid}-email" type="email" autocomplete="email" bind:value={email} />
	</SimpleField>
{/snippet}

{#snippet selectError()}
	<SimpleField
		label="Project owner"
		for="{uid}-owner"
		error={owner ? undefined : "Pick who answers the client."}
	>
		<Select.Root type="single" bind:value={owner}>
			<Select.Trigger id="{uid}-owner" class="w-full">{owner || "Pick a person"}</Select.Trigger>
			<Select.Content>
				{#each people as name (name)}<Select.Item value={name} label={name} />{/each}
			</Select.Content>
		</Select.Root>
	</SimpleField>
{/snippet}

{#snippet groupError()}
	<SimpleField label="Where we send reports" error={send ? undefined : "Pick one of the two."}>
		<RadioGroup.Root bind:value={send} aria-label="Where we send reports">
			{@render options("send", !send)}
		</RadioGroup.Root>
	</SimpleField>
{/snippet}

{#snippet disabled()}
	<SimpleField
		label="Invoice number"
		for="{uid}-disabled"
		description="The invoice is sent, so its number stays."
	>
		<Input id="{uid}-disabled" autocomplete="off" disabled value="2027-014" />
	</SimpleField>
{/snippet}

{#snippet readOnly()}
	<SimpleField label="Client portal" for="{uid}-readonly" description="Send it to your client.">
		<Input
			id="{uid}-readonly"
			autocomplete="off"
			readonly
			value="studio.example/portal/harbour-dental-lisbon"
		/>
	</SimpleField>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				plain,
				"Label and control",
				"A click on the label puts the cursor in the field.",
			)}
			{@render row(hint, "With a hint", "A long hint wraps, and a screen reader reads it too.")}
			{@render row(
				select,
				"Around a select",
				"Any control fits. Give it the id the label points to.",
			)}
			{@render row(unit, "Around an input group", "The hint goes under the whole group.")}
			{@render row(
				several,
				"Around several controls",
				"The label names the whole group, so it points at no single control.",
			)}
			{@render row(
				button,
				"With a button",
				"The button keeps its width and the field takes the rest.",
			)}
			{@render row(muted, "Muted label", "It's small and grey, for a tight side panel.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(focused, "Focused", "The control draws the ring. The words don't move.")}
			{@render row(
				error,
				"Error",
				"The message takes the hint's place. Finish the address and the hint is back.",
			)}
			{@render row(selectError, "Error on a select", "Pick a person and it goes away.")}
			{@render row(groupError, "Error on a group", "Pick one and it goes away.")}
			{@render row(
				disabled,
				"Disabled",
				"The label fades with the control. The hint stays readable, because it says why.",
			)}
			{@render row(waiting, "Button not ready", "It's grey until the address is complete.")}
			{@render row(readOnly, "Read-only", "You can select and copy it. A form still sends it.")}
		</ul>
	</section>
</div>
