<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import * as DropdownMenu from "@heyramzi/ui/shadcn/dropdown-menu";
	import {
		Archive,
		CaretDown,
		Copy,
		DotsThree,
		EnvelopeSimple,
		FolderSimple,
		LinkSimple,
		PencilSimple,
		Trash,
	} from "phosphor-svelte";

	const clients = Array.from({ length: 40 }, (_, i) => `Client ${i + 1}`);
	const orders = ["Due date", "Name", "Last change"];

	let columns = $state(["Owner", "Due date"]);
	let order = $state("Due date");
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

{#snippet open(label: string, disabled = false)}
	<DropdownMenu.Trigger {disabled}>
		{#snippet child({ props })}
			<Button {...props} variant="outline">
				{label}
				<CaretDown aria-hidden="true" data-icon="inline-end" class="text-muted-foreground" />
			</Button>
		{/snippet}
	</DropdownMenu.Trigger>
{/snippet}

{#snippet more(label: string)}
	<DropdownMenu.Trigger>
		{#snippet child({ props })}
			<Button {...props} variant="ghost" icon aria-label={label}>
				<DotsThree aria-hidden="true" weight="bold" />
			</Button>
		{/snippet}
	</DropdownMenu.Trigger>
{/snippet}

{#snippet actions()}
	<DropdownMenu.Root>
		{@render open("Actions")}
		<DropdownMenu.Content class="w-52">
			<DropdownMenu.Item>
				<PencilSimple aria-hidden="true" />
				Rename
				<DropdownMenu.Shortcut>R</DropdownMenu.Shortcut>
			</DropdownMenu.Item>
			<DropdownMenu.Item>
				<Copy aria-hidden="true" />
				Duplicate
				<DropdownMenu.Shortcut>⌘D</DropdownMenu.Shortcut>
			</DropdownMenu.Item>
			<DropdownMenu.Item>
				<Archive aria-hidden="true" />
				Archive
			</DropdownMenu.Item>
			<DropdownMenu.Separator />
			<DropdownMenu.Item variant="destructive">
				<Trash aria-hidden="true" />
				Delete
				<DropdownMenu.Shortcut>⌫</DropdownMenu.Shortcut>
			</DropdownMenu.Item>
		</DropdownMenu.Content>
	</DropdownMenu.Root>
{/snippet}

{#snippet grouped()}
	<DropdownMenu.Root>
		{@render open("New")}
		<DropdownMenu.Content class="w-52">
			<DropdownMenu.Group>
				<DropdownMenu.GroupHeading>Atelier Morel</DropdownMenu.GroupHeading>
				<DropdownMenu.Item>Project</DropdownMenu.Item>
				<DropdownMenu.Item>Invoice</DropdownMenu.Item>
			</DropdownMenu.Group>
			<DropdownMenu.Separator />
			<DropdownMenu.Group aria-label="Your team">
				<DropdownMenu.Label>Your team</DropdownMenu.Label>
				<DropdownMenu.Item>Person</DropdownMenu.Item>
				<DropdownMenu.Item>Holiday</DropdownMenu.Item>
			</DropdownMenu.Group>
		</DropdownMenu.Content>
	</DropdownMenu.Root>
{/snippet}

{#snippet submenu()}
	<DropdownMenu.Root>
		{@render open("Share")}
		<DropdownMenu.Content class="w-52">
			<DropdownMenu.Item>
				<LinkSimple aria-hidden="true" />
				Copy the link
			</DropdownMenu.Item>
			<DropdownMenu.Sub>
				<DropdownMenu.SubTrigger>
					<EnvelopeSimple aria-hidden="true" />
					Send to
				</DropdownMenu.SubTrigger>
				<DropdownMenu.SubContent>
					<DropdownMenu.Item>Ada Okafor</DropdownMenu.Item>
					<DropdownMenu.Item>Leo Martin</DropdownMenu.Item>
					<DropdownMenu.Item>Sam Weber</DropdownMenu.Item>
				</DropdownMenu.SubContent>
			</DropdownMenu.Sub>
			<DropdownMenu.Sub>
				<DropdownMenu.SubTrigger>
					<FolderSimple aria-hidden="true" />
					Move to
				</DropdownMenu.SubTrigger>
				<DropdownMenu.SubContent>
					<DropdownMenu.Item>Atelier Morel</DropdownMenu.Item>
					<DropdownMenu.Item>Brightwell Studio</DropdownMenu.Item>
				</DropdownMenu.SubContent>
			</DropdownMenu.Sub>
		</DropdownMenu.Content>
	</DropdownMenu.Root>
{/snippet}

{#snippet checkboxes()}
	<DropdownMenu.Root>
		{@render open("Columns")}
		<DropdownMenu.Content class="w-52">
			<DropdownMenu.CheckboxGroup bind:value={columns}>
				<DropdownMenu.GroupHeading>Show in the list</DropdownMenu.GroupHeading>
				{#each ["Owner", "Due date", "Budget"] as column (column)}
					<DropdownMenu.CheckboxItem value={column} closeOnSelect={false}>
						{column}
					</DropdownMenu.CheckboxItem>
				{/each}
			</DropdownMenu.CheckboxGroup>
		</DropdownMenu.Content>
	</DropdownMenu.Root>
{/snippet}

{#snippet radios()}
	<DropdownMenu.Root>
		{@render open("Sort")}
		<DropdownMenu.Content class="w-52">
			<DropdownMenu.RadioGroup bind:value={order} aria-label="Sort by">
				{#each orders as name (name)}
					<DropdownMenu.RadioItem value={name}>{name}</DropdownMenu.RadioItem>
				{/each}
			</DropdownMenu.RadioGroup>
		</DropdownMenu.Content>
	</DropdownMenu.Root>
{/snippet}

{#snippet inset()}
	<DropdownMenu.Root>
		{@render open("File")}
		<DropdownMenu.Content class="w-52">
			<DropdownMenu.Item>
				<Copy aria-hidden="true" />
				Duplicate
			</DropdownMenu.Item>
			<DropdownMenu.Item inset>Rename</DropdownMenu.Item>
			<DropdownMenu.Item inset>Print</DropdownMenu.Item>
		</DropdownMenu.Content>
	</DropdownMenu.Root>
{/snippet}

{#snippet off()}
	<DropdownMenu.Root>
		{@render open("Invoice")}
		<DropdownMenu.Content class="w-52">
			<DropdownMenu.Item>Download</DropdownMenu.Item>
			<DropdownMenu.Item disabled>Send a reminder</DropdownMenu.Item>
			<DropdownMenu.Item disabled variant="destructive">
				<Trash aria-hidden="true" />
				Delete
			</DropdownMenu.Item>
		</DropdownMenu.Content>
	</DropdownMenu.Root>
{/snippet}

{#snippet corner()}
	<div class="flex items-center justify-between gap-2 rounded-lg bg-foreground/4 py-1 pr-1 pl-3">
		<span class="truncate text-sm">Spring menu</span>
		<DropdownMenu.Root>
			{@render more("Actions for Spring menu")}
			<DropdownMenu.Content align="end">
				<DropdownMenu.Item>Rename</DropdownMenu.Item>
				<DropdownMenu.Item>Move to another client</DropdownMenu.Item>
				<DropdownMenu.Item variant="destructive">Delete the project</DropdownMenu.Item>
			</DropdownMenu.Content>
		</DropdownMenu.Root>
	</div>
{/snippet}

{#snippet long()}
	<DropdownMenu.Root>
		{@render open("Client")}
		<DropdownMenu.Content class="w-52">
			{#each clients as client (client)}
				<DropdownMenu.Item class="tabular-nums">{client}</DropdownMenu.Item>
			{/each}
		</DropdownMenu.Content>
	</DropdownMenu.Root>
{/snippet}

{#snippet disabled()}
	<DropdownMenu.Root>
		{@render open("Actions", true)}
		<DropdownMenu.Content>
			<DropdownMenu.Item>Rename</DropdownMenu.Item>
		</DropdownMenu.Content>
	</DropdownMenu.Root>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(actions, "Actions", "The one that deletes comes last, in red.")}
			{@render row(grouped, "Groups", "A heading names a group. A label does it more quietly.")}
			{@render row(submenu, "Submenu", "The row stays lit while its list is open.")}
			{@render row(checkboxes, "Checkboxes", "Any number can be on. The menu can stay open.")}
			{@render row(radios, "One of several", "A pick replaces the last one and closes the menu.")}
			{@render row(inset, "Some with icons", "Inset lines up the rows that have none.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(off, "A row that's off", "It fades, and the arrow keys skip it.")}
			{@render row(corner, "In a corner", "The menu is as wide as its longest row.")}
			{@render row(long, "Taller than the window", "It stops at the edge and scrolls inside.")}
			{@render row(disabled, "Disabled", "The button fades and nothing opens.")}
		</ul>
	</section>
</div>
