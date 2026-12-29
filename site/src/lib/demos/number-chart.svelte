<script lang="ts">
	import type { Snippet } from "svelte";
	import { NumberChart } from "@heyramzi/ui/charts";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Skeleton } from "@heyramzi/ui/shadcn/skeleton";

	const usd = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;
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

{#snippet up()}
	<NumberChart
		label="Monthly revenue"
		value={18_400}
		delta={8.2}
		direction="up-good"
		formatOptions={usd}
	/>
{/snippet}

{#snippet down()}
	<NumberChart
		label="Clients lost"
		value={0.024}
		delta={-0.6}
		direction="down-good"
		formatOptions={{ style: "percent", minimumFractionDigits: 1 }}
	/>
{/snippet}

{#snippet neutral()}
	<NumberChart label="Ad spend" value={4200} delta={14} formatOptions={usd} />
{/snippet}

{#snippet share()}
	<NumberChart
		label="Costs"
		value={6200}
		formatOptions={usd}
		share={0.34}
		shareLabel="of revenue"
		caption="1 to 30 November"
	/>
{/snippet}

{#snippet lead()}
	<NumberChart size="lg" label="Cash in the bank" value={248_300} formatOptions={usd} />
{/snippet}

{#snippet bare()}
	<NumberChart bare label="Open tasks" value={42} caption="6 are due today" />
{/snippet}

{#snippet worse()}
	<NumberChart
		label="Profit"
		value={-4200}
		negative
		delta={-32}
		direction="up-good"
		formatOptions={usd}
	/>
{/snippet}

{#snippet over()}
	<NumberChart
		label="Budget spent"
		value={6660}
		formatOptions={usd}
		share={1.11}
		shareLabel="of the budget"
		color="var(--destructive)"
	/>
{/snippet}

{#snippet nothing()}
	<NumberChart label="Average invoice" value="-" delta={null} caption="No invoice this month" />
{/snippet}

{#snippet long()}
	<NumberChart
		label="Monthly revenue from enterprise contracts billed once a year"
		value={1_284_500_000}
		delta={12_400}
		direction="up-good"
		formatOptions={usd}
		caption="From 1 to 30 November, without refunds and chargebacks"
	/>
{/snippet}

{#snippet loading()}
	<div
		role="status"
		aria-label="Loading the figure"
		class="flex flex-col gap-2 rounded-xl bg-card px-5 py-4 shadow-card"
	>
		<Skeleton class="h-3 w-24" />
		<Skeleton class="h-5 w-32" />
	</div>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-10">
			{@render row(
				up,
				"More is good",
				"The arrow follows the number. The colour says if it is good news.",
			)}
			{@render row(
				down,
				"Less is good",
				"Fewer clients lost is good news, so the arrow down is green.",
			)}
			{@render row(neutral, "Neither", "Spending more is not good or bad alone, so it stays grey.")}
			{@render row(share, "With a share", "The bar shows how much of the total this is.")}
			{@render row(lead, "Lead figure", "Use one a page, for the number people came to see.")}
			{@render row(bare, "Without a card", "For a number inside a panel that already has an edge.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-10">
			{@render row(worse, "A loss", "The figure turns red.")}
			{@render row(
				over,
				"Over the limit",
				"The bar stops at full and the text tells the real percent.",
			)}
			{@render row(nothing, "No data", "A dash, and a line that says why.")}
			{@render row(long, "Long text and big numbers", "The words take as many lines as they need.")}
			{@render row(loading, "Loading", "Two bars stand in for the name and the figure.")}
		</ul>
	</section>
</div>
