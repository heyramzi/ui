<script lang="ts">
	import type { Snippet } from "svelte";
	import { Archive, ArrowSquareOut, Copy, LinkSimple, PencilSimple, Trash } from "phosphor-svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import * as ContextMenu from "@heyramzi/ui/shadcn/context-menu";

	const stages = ["Brief", "In progress", "Client review", "Delivered"];
	const months = [
		"January",
		"February",
		"March",
		"April",
		"May",
		"June",
		"July",
		"August",
		"September",
		"October",
		"November",
		"December",
	];
	const files = [
		{ name: "Spring menu.pdf", size: "2.4 MB" },
		{ name: "Shop front.png", size: "860 KB" },
		{ name: "Price list for the wholesale customers in Belgium.xlsx", size: "48 KB" },
	];

	let owner = $state(true);
	let due = $state(false);
	let stage = $state("In progress");
	let month = $state("March");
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

<!-- `tabindex` lets a keyboard reach the area, and Shift+F10 opens its menu. -->
{#snippet area(menu: Snippet, name: string, off = false)}
	<ContextMenu.Root>
		<ContextMenu.Trigger
			disabled={off}
			aria-disabled={off || undefined}
			tabindex={off ? -1 : 0}
			role="group"
			aria-label="{name} example"
			class="flex h-20 items-center justify-center rounded-lg border border-dashed border-input text-sm text-muted-foreground focus-visible:shadow-(--ring-focus) focus-visible:outline-hidden data-disabled:opacity-50 data-[state=open]:bg-muted"
		>
			{#if off}
				No menu here
			{:else}
				<span class="any-pointer-coarse:hidden">Right-click here</span>
				<span class="hidden any-pointer-coarse:inline">Press and hold here</span>
			{/if}
		</ContextMenu.Trigger>
		<ContextMenu.Content class="w-52">{@render menu()}</ContextMenu.Content>
	</ContextMenu.Root>
{/snippet}

{#snippet actionRows()}
	<ContextMenu.Item><ArrowSquareOut aria-hidden="true" />Open</ContextMenu.Item>
	<ContextMenu.Item>
		<PencilSimple aria-hidden="true" />Rename
		<ContextMenu.Shortcut>F2</ContextMenu.Shortcut>
	</ContextMenu.Item>
	<ContextMenu.Item>
		<Copy aria-hidden="true" />Duplicate
		<ContextMenu.Shortcut>⌘D</ContextMenu.Shortcut>
	</ContextMenu.Item>
{/snippet}

{#snippet groupRows()}
	<ContextMenu.Group>
		<ContextMenu.GroupHeading>Project</ContextMenu.GroupHeading>
		<ContextMenu.Item>Open</ContextMenu.Item>
		<ContextMenu.Item>Rename</ContextMenu.Item>
	</ContextMenu.Group>
	<ContextMenu.Separator />
	<ContextMenu.Group>
		<ContextMenu.GroupHeading>Client</ContextMenu.GroupHeading>
		<ContextMenu.Item>Send an update</ContextMenu.Item>
		<ContextMenu.Item>Open the portal</ContextMenu.Item>
	</ContextMenu.Group>
{/snippet}

{#snippet subRows()}
	<ContextMenu.Item>Open</ContextMenu.Item>
	<ContextMenu.Sub>
		<ContextMenu.SubTrigger>Move to</ContextMenu.SubTrigger>
		<ContextMenu.SubContent class="w-40">
			{#each stages as name (name)}<ContextMenu.Item>{name}</ContextMenu.Item>{/each}
		</ContextMenu.SubContent>
	</ContextMenu.Sub>
	<ContextMenu.Item>Duplicate</ContextMenu.Item>
{/snippet}

{#snippet tickRows()}
	<ContextMenu.Group>
		<ContextMenu.Label>Show on the card</ContextMenu.Label>
		<ContextMenu.CheckboxItem bind:checked={owner}>Owner</ContextMenu.CheckboxItem>
		<ContextMenu.CheckboxItem bind:checked={due}>Due date</ContextMenu.CheckboxItem>
	</ContextMenu.Group>
{/snippet}

{#snippet radioRows()}
	<ContextMenu.RadioGroup bind:value={stage}>
		<ContextMenu.Label>Stage</ContextMenu.Label>
		{#each stages as name (name)}
			<ContextMenu.RadioItem value={name}>{name}</ContextMenu.RadioItem>
		{/each}
	</ContextMenu.RadioGroup>
{/snippet}

{#snippet longRows()}
	<ContextMenu.RadioGroup bind:value={month}>
		{#each ["2026", "2027", "2028"] as year (year)}
			<ContextMenu.Label>{year}</ContextMenu.Label>
			{#each months as name (name)}
				<ContextMenu.RadioItem value={year === "2026" ? name : `${name} ${year}`}>
					{name}
				</ContextMenu.RadioItem>
			{/each}
		{/each}
	</ContextMenu.RadioGroup>
{/snippet}

{#snippet dangerRows()}
	<ContextMenu.Item><ArrowSquareOut aria-hidden="true" />Open</ContextMenu.Item>
	<ContextMenu.Separator />
	<ContextMenu.Item variant="destructive"><Trash aria-hidden="true" />Delete</ContextMenu.Item>
{/snippet}

{#snippet offRows()}
	<ContextMenu.Item><LinkSimple aria-hidden="true" />Copy link</ContextMenu.Item>
	<ContextMenu.Item disabled><Archive aria-hidden="true" />Archive</ContextMenu.Item>
	<ContextMenu.Item><Copy aria-hidden="true" />Duplicate</ContextMenu.Item>
{/snippet}

{#snippet actions()}{@render area(actionRows, "Actions")}{/snippet}
{#snippet groups()}{@render area(groupRows, "Groups")}{/snippet}
{#snippet sub()}{@render area(subRows, "A menu in a menu")}{/snippet}
{#snippet ticks()}{@render area(tickRows, "On or off")}{/snippet}
{#snippet radios()}{@render area(radioRows, "One of several")}{/snippet}
{#snippet long()}{@render area(longRows, "A long menu")}{/snippet}
{#snippet danger()}{@render area(dangerRows, "Destructive")}{/snippet}
{#snippet offRow()}{@render area(offRows, "One action off")}{/snippet}
{#snippet offArea()}{@render area(actionRows, "Menu off", true)}{/snippet}

{#snippet fileList()}
	<ul class="flex flex-col">
		{#each files as { name, size } (name)}
			<li>
				<ContextMenu.Root>
					<ContextMenu.Trigger
						class="flex h-8 items-center gap-3 rounded-lg px-2 text-sm hover:bg-accent any-pointer-coarse:h-11 data-[state=open]:bg-accent"
					>
						<span class="min-w-0 flex-1 truncate">{name}</span>
						<span class="text-xs text-muted-foreground tabular-nums">{size}</span>
					</ContextMenu.Trigger>
					<ContextMenu.Content class="w-52">{@render dangerRows()}</ContextMenu.Content>
				</ContextMenu.Root>
			</li>
		{/each}
	</ul>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				actions,
				"Actions",
				"An icon helps people find a row. A shortcut sits at the end.",
			)}
			{@render row(groups, "Groups", "Name each group when the menu has more than one kind.")}
			{@render row(sub, "A menu in a menu", "Hover the row, tap it, or press the right arrow.")}
			{@render row(ticks, "On or off", "Each row has its own tick.")}
			{@render row(radios, "One of several", "The tick shows the current choice.")}
			{@render row(long, "A long menu", "It stops at the edge of the window and scrolls.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(danger, "Destructive", "It comes last, in red, after a line.")}
			{@render row(offRow, "One action off", "It fades, and the arrow keys skip it.")}
			{@render row(offArea, "Menu off", "The browser's own menu opens instead.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="In place" />
		<ul class="flex flex-col gap-8">
			{@render row(
				fileList,
				"On a list",
				"The row stays lit while its menu is open. Put the same actions in a button too, because nobody can see this menu.",
			)}
		</ul>
	</section>
</div>
