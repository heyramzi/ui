<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import * as Avatar from "@heyramzi/ui/shadcn/avatar";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import * as Item from "@heyramzi/ui/shadcn/item";
	import { CaretRight, Check, FileText, ShieldCheck } from "phosphor-svelte";

	const people = [
		{ name: "Julien Morel", initials: "JM", role: "Owner" },
		{ name: "Sofia Klein", initials: "SK", role: "Can edit" },
		{ name: "Amir Lahlou", initials: "AL", role: "Can view" },
	];

	const calendars = ["Work", "Personal"];
	let calendar = $state("Work");
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[24rem_minmax(0,1fr)]">
		<div class="w-full max-w-96 min-w-0">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet setting()}
	<Item.Root variant="outline">
		<Item.Media variant="icon"><ShieldCheck aria-hidden="true" /></Item.Media>
		<Item.Content>
			<Item.Title>Two-step sign-in</Item.Title>
			<Item.Description>Your phone gets a code each time.</Item.Description>
		</Item.Content>
		<Item.Actions>
			<Button variant="outline" size="sm" href="#item-kinds">Turn on</Button>
		</Item.Actions>
	</Item.Root>
{/snippet}

{#snippet link()}
	<Item.Root variant="outline">
		{#snippet child({ props })}
			<a href="#item-kinds" {...props}>
				<Item.Media variant="image">
					<img src="/demos/workspace.webp" alt="" />
				</Item.Media>
				<Item.Content>
					<Item.Title>Atelier Morel</Item.Title>
					<Item.Description>Website redesign, due 12 January</Item.Description>
				</Item.Content>
				<Item.Actions><CaretRight aria-hidden="true" class="text-muted-foreground" /></Item.Actions>
			</a>
		{/snippet}
	</Item.Root>
{/snippet}

{#snippet button()}
	<Item.Group class="has-data-[size=sm]:gap-1">
		{#each calendars as name (name)}
			<div role="listitem">
				<Item.Root size="sm">
					{#snippet child({ props })}
						<button
							type="button"
							aria-pressed={calendar === name}
							onclick={() => (calendar = name)}
							{...props}
						>
							<Item.Content><Item.Title>{name}</Item.Title></Item.Content>
							{#if calendar === name}
								<Item.Actions><Check aria-hidden="true" weight="bold" /></Item.Actions>
							{/if}
						</button>
					{/snippet}
				</Item.Root>
			</div>
		{/each}
	</Item.Group>
{/snippet}

{#snippet list()}
	<Item.Group class="has-data-[size=sm]:gap-0">
		{#each people as person, i (person.name)}
			{#if i}<Item.Separator class="my-0" />{/if}
			<Item.Root role="listitem" size="sm" class="px-0">
				<Item.Media>
					<Avatar.Root><Avatar.Fallback>{person.initials}</Avatar.Fallback></Avatar.Root>
				</Item.Media>
				<Item.Content>
					<Item.Title>{person.name}</Item.Title>
				</Item.Content>
				<Item.Actions class="text-muted-foreground">{person.role}</Item.Actions>
			</Item.Root>
		{/each}
	</Item.Group>
{/snippet}

{#snippet muted()}
	<Item.Root variant="muted">
		<Item.Media variant="icon"><FileText aria-hidden="true" /></Item.Media>
		<Item.Content>
			<Item.Title>Contract.pdf</Item.Title>
			<Item.Description>Signed on 4 December</Item.Description>
		</Item.Content>
	</Item.Root>
{/snippet}

{#snippet sizes()}
	<Item.Group>
		{#each ["default", "sm", "xs"] as const as size (size)}
			<Item.Root role="listitem" variant="outline" {size}>
				<Item.Media variant="icon"><FileText aria-hidden="true" /></Item.Media>
				<Item.Content>
					<Item.Title>Invoice 2026-114</Item.Title>
					<Item.Description>Paid on 18 December</Item.Description>
				</Item.Content>
			</Item.Root>
		{/each}
	</Item.Group>
{/snippet}

{#snippet noIcon()}
	<Item.Root variant="outline">
		<Item.Content>
			<Item.Title>Weekly report</Item.Title>
			<Item.Description>Every Monday at 9:00</Item.Description>
		</Item.Content>
	</Item.Root>
{/snippet}

{#snippet titleOnly()}
	<Item.Root variant="outline">
		<Item.Media variant="icon"><ShieldCheck aria-hidden="true" /></Item.Media>
		<Item.Content><Item.Title>Your email is verified</Item.Title></Item.Content>
	</Item.Root>
{/snippet}

{#snippet long()}
	<Item.Root variant="outline">
		<Item.Media variant="icon"><FileText aria-hidden="true" /></Item.Media>
		<Item.Content>
			<Item.Title>atelier_morel_website_redesign_brand_guidelines_final_version_3.pdf</Item.Title>
			<Item.Description>
				Sofia Klein added this file to "Website redesign and brand guidelines for Atelier Morel" on
				Tuesday and asked 2 people to read it.
			</Item.Description>
		</Item.Content>
		<Item.Actions>
			<Button variant="outline" size="sm" href="#item-states">Open</Button>
			<Button variant="ghost" size="sm" href="#item-states">Share</Button>
		</Item.Actions>
	</Item.Root>
{/snippet}

{#snippet disabled()}
	<Item.Root variant="outline">
		{#snippet child({ props })}
			<button type="button" disabled {...props}>
				<Item.Content>
					<Item.Title>Team calendar</Item.Title>
					<Item.Description>Ask an admin to turn it on.</Item.Description>
				</Item.Content>
			</button>
		{/snippet}
	</Item.Root>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section id="item-kinds" class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				setting,
				"With a button",
				"Only the button can be pressed, so the row stays still.",
			)}
			{@render row(link, "A link", "The whole row opens the page. Hover makes it stand out.")}
			{@render row(button, "A button", "Press a row to pick it. The tick moves to it.")}
			{@render row(list, "A list", "A screen reader says how many people there are.")}
			{@render row(muted, "Muted", "A grey fill sets it apart with no line around it.")}
			{@render row(sizes, "Sizes", "Three heights, for a page, a panel and a menu.")}
		</ul>
	</section>

	<section id="item-states" class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(noIcon, "No icon", "The text starts at the edge.")}
			{@render row(titleOnly, "Only a title", "The icon sits on the middle of the line.")}
			{@render row(long, "Long words", "The name shows in full and the text stops after 2 lines.")}
			{@render row(disabled, "Disabled", "The words fade with the row.")}
		</ul>
	</section>
</div>
