<script lang="ts">
	import type { Snippet } from "svelte";
	import { CalendarBlank, FileText, House, UsersThree } from "phosphor-svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button, buttonVariants } from "@heyramzi/ui/shadcn/button";
	import { SimpleField } from "@heyramzi/ui/shadcn/field";
	import { Input } from "@heyramzi/ui/shadcn/input";
	import * as Sheet from "@heyramzi/ui/shadcn/sheet";

	const uid = $props.id();

	const pages = [
		{ name: "Home", icon: House },
		{ name: "Clients", icon: UsersThree },
		{ name: "Calendar", icon: CalendarBlank },
		{ name: "Invoices", icon: FileText },
	];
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
	const facts = [
		["Client", "Atelier Morel"],
		["Sent", "3 December"],
		["Due", "2 January"],
		["Total", "€2,400"],
	];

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

{#snippet right()}
	<Sheet.Root>
		<Sheet.Trigger class={buttonVariants({ variant: "outline" })}>Edit client</Sheet.Trigger>
		<Sheet.Content>
			<form class="contents" onsubmit={(e) => e.preventDefault()}>
				<Sheet.Header>
					<Sheet.Title>Edit client</Sheet.Title>
					<Sheet.Description>
						Your client sees this on invoices and in the portal.
					</Sheet.Description>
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
					<Sheet.Close type="button" class={buttonVariants({ variant: "outline" })}>
						Cancel
					</Sheet.Close>
					<Button type="submit">Save client</Button>
				</Sheet.Footer>
			</form>
		</Sheet.Content>
	</Sheet.Root>
{/snippet}

{#snippet long()}
	<Sheet.Root>
		<Sheet.Trigger class={buttonVariants({ variant: "outline" })}>Billing details</Sheet.Trigger>
		<Sheet.Content>
			<form class="contents" onsubmit={(e) => e.preventDefault()}>
				<Sheet.Header>
					<Sheet.Title>Billing details of Atelier Morel and Daughters, Brussels</Sheet.Title>
				</Sheet.Header>
				<Sheet.Body>
					{#each details as label, index (label)}
						<SimpleField {label} for="{uid}-detail-{index}">
							<Input id="{uid}-detail-{index}" />
						</SimpleField>
					{/each}
				</Sheet.Body>
				<Sheet.Footer band>
					<Sheet.Close type="button" class={buttonVariants({ variant: "outline" })}>
						Cancel
					</Sheet.Close>
					<Button type="submit">Save details</Button>
				</Sheet.Footer>
			</form>
		</Sheet.Content>
	</Sheet.Root>
{/snippet}

{#snippet left()}
	<Sheet.Root>
		<Sheet.Trigger class={buttonVariants({ variant: "outline" })}>Menu</Sheet.Trigger>
		<Sheet.Content side="left" class="sm:max-w-72">
			<Sheet.Header>
				<Sheet.Title>Brightwell Studio</Sheet.Title>
			</Sheet.Header>
			<Sheet.Body class="gap-1 px-2">
				{#each pages as { name, icon: Icon } (name)}
					<Sheet.Close class={buttonVariants({ variant: "ghost", class: "justify-start" })}>
						<Icon aria-hidden="true" />{name}
					</Sheet.Close>
				{/each}
			</Sheet.Body>
		</Sheet.Content>
	</Sheet.Root>
{/snippet}

{#snippet bottom()}
	<Sheet.Root>
		<Sheet.Trigger class={buttonVariants({ variant: "outline" })}>Share page</Sheet.Trigger>
		<Sheet.Content side="bottom">
			<Sheet.Header>
				<Sheet.Title>Share this page</Sheet.Title>
				<Sheet.Description>Your team can read it with the link.</Sheet.Description>
			</Sheet.Header>
			<Sheet.Footer>
				<Button>Copy link</Button>
				<Sheet.Close class={buttonVariants({ variant: "outline" })}>Cancel</Sheet.Close>
			</Sheet.Footer>
		</Sheet.Content>
	</Sheet.Root>
{/snippet}

{#snippet flush()}
	<Sheet.Root>
		<Sheet.Trigger class={buttonVariants({ variant: "outline" })}>Invoice 2041</Sheet.Trigger>
		<Sheet.Content floating={false}>
			<Sheet.Header>
				<Sheet.Title>Invoice 2041</Sheet.Title>
			</Sheet.Header>
			<Sheet.Body>
				<dl class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-3">
					{#each facts as [name, value] (name)}
						<dt class="text-muted-foreground">{name}</dt>
						<dd>{value}</dd>
					{/each}
				</dl>
			</Sheet.Body>
		</Sheet.Content>
	</Sheet.Root>
{/snippet}

{#snippet error()}
	<Sheet.Root onOpenChange={() => (checked = false)}>
		<Sheet.Trigger class={buttonVariants({ variant: "outline" })}>Invite someone</Sheet.Trigger>
		<Sheet.Content>
			<form
				class="contents"
				novalidate
				onsubmit={(e) => {
					e.preventDefault();
					checked = true;
				}}
			>
				<Sheet.Header>
					<Sheet.Title>Invite someone</Sheet.Title>
				</Sheet.Header>
				<Sheet.Body>
					<SimpleField label="Email" for="{uid}-email" error={emailError}>
						<Input id="{uid}-email" type="email" autocomplete="off" bind:value={email} />
					</SimpleField>
				</Sheet.Body>
				<Sheet.Footer band>
					<Sheet.Close type="button" class={buttonVariants({ variant: "outline" })}>
						Cancel
					</Sheet.Close>
					<Button type="submit">Send invite</Button>
				</Sheet.Footer>
			</form>
		</Sheet.Content>
	</Sheet.Root>
{/snippet}

{#snippet working()}
	<Sheet.Root bind:open={saveOpen}>
		<Sheet.Trigger class={buttonVariants({ variant: "outline" })}>Rename project</Sheet.Trigger>
		<Sheet.Content>
			<form class="contents" onsubmit={save}>
				<Sheet.Header>
					<Sheet.Title>Rename project</Sheet.Title>
				</Sheet.Header>
				<Sheet.Body>
					<SimpleField label="Name" for="{uid}-name">
						<Input id="{uid}-name" value="Spring menu" autocomplete="off" />
					</SimpleField>
				</Sheet.Body>
				<Sheet.Footer band>
					<Sheet.Close type="button" class={buttonVariants({ variant: "outline" })}>
						Cancel
					</Sheet.Close>
					<Button type="submit" loading={saving}>Save name</Button>
				</Sheet.Footer>
			</form>
		</Sheet.Content>
	</Sheet.Root>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(right, "Right", "People edit something and still see the page beside it.")}
			{@render row(long, "Long form", "The fields scroll. The title and the buttons stay.")}
			{@render row(left, "Left", "The menu of an app opens from here on a phone.")}
			{@render row(bottom, "Bottom", "It holds a few choices, close to the thumb.")}
			{@render row(
				flush,
				"Against the edge",
				"It touches the window, with no gap and no round corners.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(error, "Error", "Send it to see the message. The sheet stays open.")}
			{@render row(working, "Working", "The button turns while it saves, then the sheet closes.")}
		</ul>
	</section>
</div>
