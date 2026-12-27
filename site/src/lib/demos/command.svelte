<script lang="ts">
	import type { Snippet } from "svelte";
	import { CalendarBlank, FileText, GearSix, House, Plus, UsersThree } from "phosphor-svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { buttonVariants } from "@heyramzi/ui/shadcn/button";
	import * as Command from "@heyramzi/ui/shadcn/command";
	import { Spinner } from "@heyramzi/ui/shadcn/spinner";

	const pages = [
		{ name: "Home", icon: House, keys: "G H" },
		{ name: "Clients", icon: UsersThree, keys: "G C" },
		{ name: "Calendar", icon: CalendarBlank, keys: "G A" },
		{ name: "Invoices", icon: FileText, keys: "G I" },
		{ name: "Settings", icon: GearSix, keys: "G S" },
	];
	const actions = ["New client", "New invoice", "New project"];
	const stages = ["Brief", "In progress", "In review", "Delivered"];

	const box = "h-auto rounded-xl border border-border";

	let open = $state(false);
	let stage = $state("In progress");
	let missing = $state("Zanzibar");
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

{#snippet pageRows()}
	{#each pages as { name, icon: Icon, keys } (name)}
		<Command.Item value={name} onSelect={() => (open = false)}>
			<Icon aria-hidden="true" />{name}
			<Command.Shortcut>{keys}</Command.Shortcut>
		</Command.Item>
	{/each}
{/snippet}

{#snippet palette()}
	<button class={buttonVariants({ variant: "outline" })} onclick={() => (open = true)}>
		Search the app
	</button>
	<Command.Dialog bind:open title="Search the app" description="Find a page or start something.">
		<Command.Input size="lg" placeholder="Search pages and actions" />
		<Command.List>
			<Command.Empty>Nothing by that name.</Command.Empty>
			<Command.Group heading="Pages">{@render pageRows()}</Command.Group>
			<Command.Group heading="Actions">
				{#each actions as name (name)}
					<Command.Item value={name} onSelect={() => (open = false)}>
						<Plus aria-hidden="true" />{name}
					</Command.Item>
				{/each}
			</Command.Group>
		</Command.List>
	</Command.Dialog>
{/snippet}

{#snippet inPage()}
	<Command.Root class={box} label="Pages">
		<Command.Input placeholder="Search pages" />
		<Command.List>
			<Command.Empty>Nothing by that name.</Command.Empty>
			{@render pageRows()}
		</Command.List>
	</Command.Root>
{/snippet}

{#snippet groups()}
	<Command.Root class={box} label="Clients">
		<Command.Input placeholder="Search clients" />
		<Command.List>
			<Command.Empty>Nothing by that name.</Command.Empty>
			<Command.Group heading="Active">
				<Command.Item>Maison Clément</Command.Item>
				<Command.Item>Harbour Coffee</Command.Item>
			</Command.Group>
			<Command.Group heading="Past">
				<Command.Item>Studio Nord</Command.Item>
			</Command.Group>
		</Command.List>
	</Command.Root>
{/snippet}

{#snippet picked()}
	<Command.Root class={box} label="Stage" value={stage}>
		<Command.Input placeholder="Search stages" />
		<Command.List>
			<Command.Empty>Nothing by that name.</Command.Empty>
			{#each stages as name (name)}
				<Command.Item value={name} data-checked={stage === name} onSelect={() => (stage = name)}>
					{name}
				</Command.Item>
			{/each}
		</Command.List>
	</Command.Root>
{/snippet}

{#snippet disabled()}
	<Command.Root class={box} label="Actions">
		<Command.Input placeholder="Search actions" />
		<Command.List>
			<Command.Empty>Nothing by that name.</Command.Empty>
			<Command.Item>Copy link</Command.Item>
			<Command.Item disabled>Send invoice</Command.Item>
			<Command.Item>Archive</Command.Item>
		</Command.List>
	</Command.Root>
{/snippet}

{#snippet empty()}
	<Command.Root class={box} label="Cities">
		<Command.Input placeholder="Search cities" bind:value={missing} />
		<Command.List>
			<Command.Empty>Nothing by that name.</Command.Empty>
			{#each ["Lisbon", "Paris", "Tokyo"] as name (name)}
				<Command.Item>{name}</Command.Item>
			{/each}
		</Command.List>
	</Command.Root>
{/snippet}

{#snippet loading()}
	<Command.Root class={box} label="Tasks" shouldFilter={false}>
		<Command.Input placeholder="Search tasks" />
		<Command.List aria-busy="true">
			<Command.Loading
				class="flex items-center justify-center gap-2 py-6 text-(length:--text-control) text-muted-foreground"
			>
				<Spinner aria-hidden="true" />Loading tasks
			</Command.Loading>
		</Command.List>
	</Command.Root>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				palette,
				"Palette",
				"People open it from anywhere to go to a page or do something.",
			)}
			{@render row(inPage, "In the page", "Each row can show an icon and its keys.")}
			{@render row(groups, "Groups", "Name each group when the list has more than one kind.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(
				picked,
				"Picked",
				"A check marks the one in use. The grey row is where you are.",
			)}
			{@render row(disabled, "Disabled", "The arrow keys skip a row that can't be used right now.")}
			{@render row(empty, "Nothing found", "It says so. Clear the search to get the list back.")}
			{@render row(loading, "Loading", "The rows aren't here yet. People can already type.")}
		</ul>
	</section>
</div>
