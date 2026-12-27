<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Slider } from "@heyramzi/ui/shadcn/slider";

	const teams = [1, 5, 10, 25, 50, 100];

	let volume = $state(60);
	let guests = $state(4);
	let stop = $state(2);
	let price = $state([200, 650]);
	let pace = $state(140);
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

<!-- Hidden from a screen reader, because the thumb already says the name and the value. -->
{#snippet words(name: string, value: string)}
	<div class="mb-1 flex justify-between gap-4 text-sm" aria-hidden="true">
		<span class="font-medium">{name}</span>
		<span class="text-muted-foreground tabular-nums">{value}</span>
	</div>
{/snippet}

{#snippet plain()}
	<Slider type="single" bind:value={volume} thumbLabel="Volume" />
{/snippet}

{#snippet withValue()}
	{@render words("Guests", `${guests}`)}
	<Slider type="single" bind:value={guests} min={1} max={8} thumbLabel="Guests" />
{/snippet}

{#snippet stops()}
	{@render words("Team size", `${teams[stop]} people`)}
	<Slider
		type="single"
		bind:value={stop}
		max={teams.length - 1}
		thumbLabel="Team size"
		valueText="{teams[stop]} people"
	/>
{/snippet}

{#snippet range()}
	{@render words("Price", `€${price[0]} to €${price[1]}`)}
	<Slider type="multiple" bind:value={price} max={1000} step={50} thumbLabel="Price" />
{/snippet}

{#snippet colour()}
	<Slider
		type="single"
		bind:value={pace}
		min={80}
		max={200}
		thumbLabel="Reading pace"
		class="text-warning"
	/>
{/snippet}

{#snippet start()}
	<Slider type="single" value={0} thumbLabel="At the start" />
{/snippet}

{#snippet end()}
	<Slider type="single" value={100} thumbLabel="At the end" />
{/snippet}

{#snippet disabled()}
	<Slider type="single" value={40} disabled thumbLabel="Disabled" />
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(plain, "Plain", "The exact number doesn't matter, like a volume.")}
			{@render row(withValue, "With its value", "Show the number when people need to know it.")}
			{@render row(stops, "Uneven stops", "The thumb jumps from 1 to 5 to 10, up to 100 people.")}
			{@render row(range, "A range", "Two thumbs set the lowest and the highest.")}
			{@render row(colour, "Another colour", "One text colour paints the line and the thumb.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(start, "At the start", "Hover the thumb and it grows a little.")}
			{@render row(end, "At the end", "The thumb stops at the edge of the line.")}
			{@render row(disabled, "Disabled", "It fades, and it can't be moved.")}
		</ul>
	</section>
</div>
