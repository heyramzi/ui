<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button, buttonVariants } from "@heyramzi/ui/shadcn/button";
	import * as Drawer from "@heyramzi/ui/shadcn/drawer";
	import * as Field from "@heyramzi/ui/shadcn/field";
	import { Input } from "@heyramzi/ui/shadcn/input";
	import * as RadioGroup from "@heyramzi/ui/shadcn/radio-group";

	const uid = $props.id();

	const times = [
		{ value: "evening", label: "This evening", hint: "It comes back at 18:00." },
		{ value: "tomorrow", label: "Tomorrow morning", hint: "It comes back at 9:00." },
		{ value: "monday", label: "Next Monday", hint: "It comes back at 9:00." },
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
	];
	const sides = [
		{ direction: "right", label: "From the right" },
		{ direction: "left", label: "From the left" },
		{ direction: "top", label: "From the top" },
	] as const;

	let open = $state(false);
	let snooze = $state("evening");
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

{#snippet choices()}
	<Drawer.Root bind:open>
		<Drawer.Trigger class={buttonVariants({ variant: "outline" })}>Snooze</Drawer.Trigger>
		<Drawer.Content>
			<Drawer.Header>
				<Drawer.Title>Snooze until</Drawer.Title>
				<Drawer.Description>The thread leaves the inbox and comes back then.</Drawer.Description>
			</Drawer.Header>
			<div class="min-h-0 flex-1 overflow-y-auto px-4 py-1">
				<RadioGroup.Root bind:value={snooze} class="gap-2" aria-label="Snooze until">
					{#each times as time (time.value)}
						<Field.Label for="{uid}-{time.value}">
							<Field.Field orientation="horizontal">
								<Field.Content>
									<Field.Title>{time.label}</Field.Title>
									<Field.Description>{time.hint}</Field.Description>
								</Field.Content>
								<RadioGroup.Item value={time.value} id="{uid}-{time.value}" />
							</Field.Field>
						</Field.Label>
					{/each}
				</RadioGroup.Root>
			</div>
			<Drawer.Footer>
				<Button onclick={() => (open = false)}>Snooze</Button>
				<Drawer.Close class={buttonVariants({ variant: "outline" })}>Cancel</Drawer.Close>
			</Drawer.Footer>
		</Drawer.Content>
	</Drawer.Root>
{/snippet}

{#snippet long()}
	<Drawer.Root>
		<Drawer.Trigger class={buttonVariants({ variant: "outline" })}>Billing details</Drawer.Trigger>
		<Drawer.Content>
			<form class="contents" onsubmit={(e) => e.preventDefault()}>
				<Drawer.Header>
					<Drawer.Title>Billing details of Atelier Morel and Daughters, Brussels</Drawer.Title>
				</Drawer.Header>
				<div class="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-1">
					{#each details as label, index (label)}
						<Field.SimpleField {label} for="{uid}-detail-{index}">
							<Input id="{uid}-detail-{index}" />
						</Field.SimpleField>
					{/each}
				</div>
				<Drawer.Footer>
					<Button type="submit">Save details</Button>
					<Drawer.Close type="button" class={buttonVariants({ variant: "outline" })}>
						Cancel
					</Drawer.Close>
				</Drawer.Footer>
			</form>
		</Drawer.Content>
	</Drawer.Root>
{/snippet}

{#snippet otherSides()}
	<div class="flex flex-wrap gap-2">
		{#each sides as { direction, label } (direction)}
			<Drawer.Root {direction}>
				<Drawer.Trigger class={buttonVariants({ variant: "outline" })}>{label}</Drawer.Trigger>
				<Drawer.Content>
					<Drawer.Header>
						<Drawer.Title>Invoice 2041</Drawer.Title>
						<Drawer.Description>Atelier Morel paid it on 3 December.</Drawer.Description>
					</Drawer.Header>
					<Drawer.Footer>
						<Drawer.Close class={buttonVariants({ variant: "outline" })}>Close</Drawer.Close>
					</Drawer.Footer>
				</Drawer.Content>
			</Drawer.Root>
		{/each}
	</div>
{/snippet}

{#snippet error()}
	<Drawer.Root onOpenChange={() => (checked = false)}>
		<Drawer.Trigger class={buttonVariants({ variant: "outline" })}>Invite someone</Drawer.Trigger>
		<Drawer.Content>
			<form
				class="contents"
				novalidate
				onsubmit={(e) => {
					e.preventDefault();
					checked = true;
				}}
			>
				<Drawer.Header>
					<Drawer.Title>Invite someone</Drawer.Title>
				</Drawer.Header>
				<div class="px-4">
					<Field.SimpleField label="Email" for="{uid}-email" error={emailError}>
						<Input id="{uid}-email" type="email" autocomplete="off" bind:value={email} />
					</Field.SimpleField>
				</div>
				<Drawer.Footer>
					<Button type="submit">Send invite</Button>
					<Drawer.Close type="button" class={buttonVariants({ variant: "outline" })}>
						Cancel
					</Drawer.Close>
				</Drawer.Footer>
			</form>
		</Drawer.Content>
	</Drawer.Root>
{/snippet}

{#snippet working()}
	<Drawer.Root bind:open={saveOpen}>
		<Drawer.Trigger class={buttonVariants({ variant: "outline" })}>Rename project</Drawer.Trigger>
		<Drawer.Content>
			<form class="contents" onsubmit={save}>
				<Drawer.Header>
					<Drawer.Title>Rename project</Drawer.Title>
				</Drawer.Header>
				<div class="px-4">
					<Field.SimpleField label="Name" for="{uid}-name">
						<Input id="{uid}-name" value="Spring menu" autocomplete="off" />
					</Field.SimpleField>
				</div>
				<Drawer.Footer>
					<Button type="submit" loading={saving}>Save name</Button>
					<Drawer.Close type="button" class={buttonVariants({ variant: "outline" })}>
						Cancel
					</Drawer.Close>
				</Drawer.Footer>
			</form>
		</Drawer.Content>
	</Drawer.Root>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(choices, "Choices", "A thumb reaches every choice, and can drag it shut.")}
			{@render row(long, "Long form", "The fields scroll. The title and the buttons stay.")}
			{@render row(
				otherSides,
				"Other sides",
				"You can drag these shut too. With a mouse, a sheet fits better.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(error, "Error", "Send it to see the message. The drawer stays open.")}
			{@render row(working, "Working", "The button turns while it saves, then the drawer closes.")}
		</ul>
	</section>
</div>
