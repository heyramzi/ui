<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { SegmentedFilter } from "@heyramzi/ui/components/segmented";
	import * as AlertDialog from "@heyramzi/ui/shadcn/alert-dialog";
	import { Button, buttonVariants } from "@heyramzi/ui/shadcn/button";
	import * as Dialog from "@heyramzi/ui/shadcn/dialog";
	import { SimpleField } from "@heyramzi/ui/shadcn/field";
	import { Input } from "@heyramzi/ui/shadcn/input";
	import { Label } from "@heyramzi/ui/shadcn/label";
	import * as Sheet from "@heyramzi/ui/shadcn/sheet";

	const uid = $props.id();

	const languages = [
		{ value: "en", label: "EN" },
		{ value: "fr", label: "FR" },
	] as const;
	const details = [
		"Company",
		"VAT number",
		"Street",
		"Postcode",
		"City",
		"Country",
		"Billing email",
		"Phone",
		"Contact name",
		"Payment terms",
		"Order number",
		"Notes for the invoice",
	];
	const projects = [
		{ name: "Spring menu", client: "Atelier Morel" },
		{ name: "Shop front and window lettering for the Brussels store", client: "Weber Print" },
		{ name: "Yearly report", client: "Costa and Sons" },
	];

	let language = $state<"en" | "fr">("en");
	let email = $state("ana@ateliermorel");
	let checked = $state(false);
	let saving = $state(false);
	let saveOpen = $state(false);

	const emailError = $derived(
		checked && !/@.+\..+/.test(email) ? "Add the end of the address, like .com." : undefined,
	);

	function save(event: SubmitEvent) {
		event.preventDefault();
		saving = true;
		setTimeout(() => {
			saving = false;
			saveOpen = false;
		}, 2000);
	}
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

{#snippet form()}
	<Dialog.Root>
		<Dialog.Trigger class={buttonVariants({ variant: "outline" })}>Add project</Dialog.Trigger>
		<Dialog.Content>
			<form class="contents" onsubmit={(e) => e.preventDefault()}>
				<Dialog.Header>
					<Dialog.Title>Add project</Dialog.Title>
				</Dialog.Header>
				<Dialog.Body>
					<SimpleField label="ClickUp task" for="{uid}-task">
						<Input id="{uid}-task" placeholder="Paste a task link or ID" />
					</SimpleField>
					<SimpleField label="Company" for="{uid}-company">
						<Input id="{uid}-company" placeholder="Atelier Morel" />
					</SimpleField>
					<div class="flex items-center justify-between">
						<Label>Language</Label>
						<SegmentedFilter
							options={languages}
							bind:value={language}
							ariaLabel="Language"
							block={false}
						/>
					</div>
				</Dialog.Body>
				<Dialog.Footer band>
					<Dialog.Close type="button" class={buttonVariants({ variant: "outline" })}>
						Cancel
					</Dialog.Close>
					<Button type="submit">Add project</Button>
				</Dialog.Footer>
			</form>
		</Dialog.Content>
	</Dialog.Root>
{/snippet}

{#snippet message()}
	<Dialog.Root>
		<Dialog.Trigger class={buttonVariants({ variant: "outline" })}>Share portal</Dialog.Trigger>
		<Dialog.Content>
			<Dialog.Header>
				<Dialog.Title>The portal is ready</Dialog.Title>
				<Dialog.Description>
					Atelier Morel can open it with the link you sent. They see their tasks, files and
					invoices.
				</Dialog.Description>
			</Dialog.Header>
			<Dialog.Footer showCloseButton>
				<Button>Copy link</Button>
			</Dialog.Footer>
		</Dialog.Content>
	</Dialog.Root>
{/snippet}

{#snippet long()}
	<Dialog.Root>
		<Dialog.Trigger class={buttonVariants({ variant: "outline" })}>Billing details</Dialog.Trigger>
		<Dialog.Content>
			<form class="contents" onsubmit={(e) => e.preventDefault()}>
				<Dialog.Header>
					<Dialog.Title>Billing details of Atelier Morel and Daughters, Brussels</Dialog.Title>
					<Dialog.Description>Your client sees these on every invoice.</Dialog.Description>
				</Dialog.Header>
				<Dialog.Body>
					{#each details as label, index (label)}
						<SimpleField {label} for="{uid}-detail-{index}">
							<Input id="{uid}-detail-{index}" />
						</SimpleField>
					{/each}
				</Dialog.Body>
				<Dialog.Footer band>
					<Dialog.Close type="button" class={buttonVariants({ variant: "outline" })}>
						Cancel
					</Dialog.Close>
					<Button type="submit">Save details</Button>
				</Dialog.Footer>
			</form>
		</Dialog.Content>
	</Dialog.Root>
{/snippet}

{#snippet wide()}
	<Dialog.Root>
		<Dialog.Trigger class={buttonVariants({ variant: "outline" })}>Link a project</Dialog.Trigger>
		<Dialog.Content class="sm:max-w-2xl">
			<Dialog.Header>
				<Dialog.Title>Link this call to a project</Dialog.Title>
			</Dialog.Header>
			<Dialog.Body class="gap-2">
				{#each projects as { name, client } (name)}
					<Dialog.Close
						class={buttonVariants({
							variant: "outline",
							class: "h-auto w-full justify-between gap-4 py-3 text-left whitespace-normal",
						})}
					>
						<span class="min-w-0">{name}</span>
						<span class="shrink-0 text-muted-foreground">{client}</span>
					</Dialog.Close>
				{/each}
			</Dialog.Body>
		</Dialog.Content>
	</Dialog.Root>
{/snippet}

{#snippet noX()}
	<Dialog.Root>
		<Dialog.Trigger class={buttonVariants({ variant: "outline" })}>Move the call</Dialog.Trigger>
		<Dialog.Content class="sm:max-w-sm" showCloseButton={false}>
			<Dialog.Header>
				<Dialog.Title>Move all the calls, or only this one?</Dialog.Title>
				<Dialog.Description>This call happens every Tuesday.</Dialog.Description>
			</Dialog.Header>
			<Dialog.Footer>
				<Dialog.Close class={buttonVariants({ variant: "outline" })}>All calls</Dialog.Close>
				<Dialog.Close class={buttonVariants()}>Only this one</Dialog.Close>
			</Dialog.Footer>
		</Dialog.Content>
	</Dialog.Root>
{/snippet}

{#snippet error()}
	<Dialog.Root onOpenChange={() => (checked = false)}>
		<Dialog.Trigger class={buttonVariants({ variant: "outline" })}>Invite someone</Dialog.Trigger>
		<Dialog.Content>
			<form
				class="contents"
				novalidate
				onsubmit={(e) => {
					e.preventDefault();
					checked = true;
				}}
			>
				<Dialog.Header>
					<Dialog.Title>Invite someone</Dialog.Title>
				</Dialog.Header>
				<Dialog.Body>
					<SimpleField label="Email" for="{uid}-email" error={emailError}>
						<Input id="{uid}-email" type="email" autocomplete="off" bind:value={email} />
					</SimpleField>
				</Dialog.Body>
				<Dialog.Footer band>
					<Dialog.Close type="button" class={buttonVariants({ variant: "outline" })}>
						Cancel
					</Dialog.Close>
					<Button type="submit">Send invite</Button>
				</Dialog.Footer>
			</form>
		</Dialog.Content>
	</Dialog.Root>
{/snippet}

{#snippet working()}
	<Dialog.Root bind:open={saveOpen}>
		<Dialog.Trigger class={buttonVariants({ variant: "outline" })}>Rename project</Dialog.Trigger>
		<Dialog.Content>
			<form class="contents" onsubmit={save}>
				<Dialog.Header>
					<Dialog.Title>Rename project</Dialog.Title>
				</Dialog.Header>
				<Dialog.Body>
					<SimpleField label="Name" for="{uid}-name">
						<Input id="{uid}-name" value="Spring menu" autocomplete="off" />
					</SimpleField>
				</Dialog.Body>
				<Dialog.Footer band>
					<Dialog.Close type="button" class={buttonVariants({ variant: "outline" })}>
						Cancel
					</Dialog.Close>
					<Button type="submit" loading={saving}>Save name</Button>
				</Dialog.Footer>
			</form>
		</Dialog.Content>
	</Dialog.Root>
{/snippet}

{#snippet confirm()}
	<AlertDialog.Root>
		<AlertDialog.Trigger class={buttonVariants({ variant: "outline" })}>
			Delete project
		</AlertDialog.Trigger>
		<AlertDialog.Content>
			<AlertDialog.Header>
				<AlertDialog.Title>Delete Atelier Morel?</AlertDialog.Title>
				<AlertDialog.Description>
					Its tasks, invoices and files go with it. You can't undo this.
				</AlertDialog.Description>
			</AlertDialog.Header>
			<AlertDialog.Footer>
				<AlertDialog.Cancel>Keep it</AlertDialog.Cancel>
				<AlertDialog.Action class={buttonVariants({ variant: "destructive" })}>
					Delete project
				</AlertDialog.Action>
			</AlertDialog.Footer>
		</AlertDialog.Content>
	</AlertDialog.Root>
{/snippet}

{#snippet sheet()}
	<Sheet.Root>
		<Sheet.Trigger class={buttonVariants({ variant: "outline" })}>Edit client</Sheet.Trigger>
		<Sheet.Content side="right">
			<Sheet.Header>
				<Sheet.Title>Edit client</Sheet.Title>
				<Sheet.Description>Your client sees this on invoices and in the portal.</Sheet.Description>
			</Sheet.Header>
			<Sheet.Body>
				<SimpleField label="Name" for="{uid}-client">
					<Input id="{uid}-client" value="Atelier Morel" />
				</SimpleField>
				<SimpleField label="Billing email" for="{uid}-billing">
					<Input id="{uid}-billing" value="billing@ateliermorel.example" />
				</SimpleField>
			</Sheet.Body>
			<Sheet.Footer band>
				<Sheet.Close class={buttonVariants({ variant: "outline" })}>Cancel</Sheet.Close>
				<Button>Save</Button>
			</Sheet.Footer>
		</Sheet.Content>
	</Sheet.Root>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(form, "Form", "A few fields. A grey band holds the buttons.")}
			{@render row(message, "Message", "A title, a few words and what to do next.")}
			{@render row(long, "Long form", "The fields scroll. The title and the buttons stay.")}
			{@render row(wide, "Wide", "A list people read needs more room than a form.")}
			{@render row(
				noX,
				"No close button",
				"The two buttons are the whole answer. Escape still closes it.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(error, "Error", "Send it to see the message. The dialog stays open.")}
			{@render row(working, "Working", "The button turns while it saves, then the dialog closes.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Dialog, alert dialog or sheet?" />
		<ul class="flex flex-col gap-8">
			{@render row(
				confirm,
				"Alert dialog",
				"A question they have to answer. A click outside does nothing.",
			)}
			{@render row(sheet, "Sheet", "Something to edit while the page stays in view beside it.")}
		</ul>
	</section>
</div>
