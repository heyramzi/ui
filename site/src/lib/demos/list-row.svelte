<script lang="ts">
	import type { Snippet } from "svelte";
	import {
		Bank,
		ChartLineUp,
		Files,
		FolderSimple,
		House,
		Tray,
		UsersThree,
		Warning,
	} from "phosphor-svelte";
	import { ListRow } from "@heyramzi/ui/components/list-row";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";

	const views = [
		{ id: "all", label: "All quotes", icon: Tray, count: 128 },
		{ id: "clients", label: "Clients", icon: UsersThree, count: 42 },
		{ id: "files", label: "Files", icon: Files, count: 9 },
	];
	const LONG = "Vandenberghe, Oduya and Partners Structural Engineering";
	const years = [
		{ year: 2026, income: 100, result: "€18,400" },
		{ year: 2025, income: 72, result: "€11,900" },
		{ year: 2024, income: 41, result: "€4,250" },
	];

	let view = $state("all");
	let late = $state(true);
	let open = $state(true);
	let year = $state(2026);
	let said = $state("");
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

{#snippet picks()}
	<ul class="flex flex-col gap-0.5">
		{#each views as item (item.id)}
			<li>
				<ListRow label={item.label} active={view === item.id} onclick={() => (view = item.id)}>
					{#snippet leading()}
						<item.icon aria-hidden="true" weight={view === item.id ? "fill" : "regular"} />
					{/snippet}
					{#snippet end()}{item.count}{/snippet}
				</ListRow>
			</li>
		{/each}
	</ul>
{/snippet}

{#snippet filter()}
	<ListRow label="4 quotes are late" pressed={late} onclick={() => (late = !late)}>
		{#snippet leading()}<Warning aria-hidden="true" />{/snippet}
	</ListRow>
{/snippet}

{#snippet link()}
	<ListRow label="Brightwell Legal" description="Contract workflow" href="#list-row-kinds" caret>
		{#snippet leading()}<FolderSimple aria-hidden="true" />{/snippet}
	</ListRow>
{/snippet}

{#snippet folds()}
	<div>
		<ListRow label="Contracts" expanded={open} onclick={() => (open = !open)}>
			{#snippet leading()}<FolderSimple aria-hidden="true" />{/snippet}
		</ListRow>
		{#if open}
			<ul class="ps-6">
				<li><ListRow label="Retainer 2027" href="#list-row-kinds" /></li>
				<li><ListRow label="Data processing" href="#list-row-kinds" /></li>
			</ul>
		{/if}
	</div>
{/snippet}

{#snippet tile(Icon: typeof House)}
	<span class="grid size-7 place-items-center rounded-sm bg-foreground/6">
		<Icon aria-hidden="true" class="size-4" />
	</span>
{/snippet}

{#snippet amount(value: string)}
	<span class="text-sm font-medium text-foreground">{value}</span>
{/snippet}

{#snippet roomy()}
	<ul>
		<li>
			<ListRow density="roomy" label="Flat in Lisbon" onclick={() => (said = "The flat opens.")}>
				{#snippet leading()}{@render tile(House)}{/snippet}
				{#snippet end()}{@render amount("€214,000")}{/snippet}
			</ListRow>
		</li>
		<li>
			<ListRow density="roomy" label="Index fund" onclick={() => (said = "The fund opens.")}>
				{#snippet leading()}{@render tile(ChartLineUp)}{/snippet}
				{#snippet end()}<span>+0.42%</span>{@render amount("€38,120")}{/snippet}
			</ListRow>
		</li>
		<li>
			<ListRow density="roomy" label="Current account">
				{#snippet leading()}{@render tile(Bank)}{/snippet}
				{#snippet end()}{@render amount("€6,480")}{/snippet}
			</ListRow>
		</li>
	</ul>
{/snippet}

{#snippet own()}
	<ul class="flex flex-col gap-0.5">
		{#each years as item (item.year)}
			<li>
				<ListRow density="roomy" pressed={year === item.year} onclick={() => (year = item.year)}>
					{#snippet leading()}
						<span class="text-xs font-medium tabular-nums">{item.year}</span>
					{/snippet}
					<span class="block h-2 overflow-hidden rounded-sm bg-foreground/6">
						<span class="block h-full bg-success" style:width="{item.income}%"></span>
					</span>
					{#snippet end()}{item.result}{/snippet}
				</ListRow>
			</li>
		{/each}
	</ul>
{/snippet}

{#snippet long()}
	<ListRow label={LONG} href="#list-row-states" caret>
		{#snippet end()}12{/snippet}
	</ListRow>
{/snippet}

{#snippet disabled()}
	<ListRow label="Archive" disabled onclick={() => {}}>
		{#snippet leading()}<Files aria-hidden="true" />{/snippet}
		{#snippet end()}0{/snippet}
	</ListRow>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section id="list-row-kinds" class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(picks, "To pick one", "The open row is grey and its icon fills.")}
			{@render row(filter, "To turn on and off", "It stays grey while the filter is on.")}
			{@render row(link, "To open a page", "It's a link, and the caret says it leads somewhere.")}
			{@render row(folds, "To fold", "The caret turns, and the rows under it come and go.")}
			{@render row(
				roomy,
				"Roomy",
				"It's 44px tall, for a tile or an amount. The last row opens nothing, so it has no hover.",
			)}
			{@render row(own, "With its own content", "A bar takes the place of the label.")}
		</ul>
		<p role="status" class="min-h-5 text-sm text-muted-foreground">{said}</p>
	</section>

	<section id="list-row-states" class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(long, "Too long", "The end is cut. Hover it to read the whole name.")}
			{@render row(disabled, "Disabled", "It fades and takes no press.")}
		</ul>
	</section>
</div>
