<script lang="ts">
	import type { Snippet } from "svelte";
	import { DonutChart, Legend } from "@heyramzi/ui/charts";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Skeleton } from "@heyramzi/ui/shadcn/skeleton";

	const visits = [
		{ source: "Direct", visits: 4200, color: "var(--chart-1)" },
		{ source: "Search", visits: 3100, color: "var(--chart-2)" },
		{ source: "Social", visits: 1800, color: "var(--chart-3)" },
		{ source: "Email", visits: 900, color: "var(--chart-4)" },
	];
	const hours = [
		{ team: "Design", hours: 64 },
		{ team: "Build", hours: 128 },
	];
	const revenue = [
		{ plan: "Enterprise contracts billed once a year", amount: 1_284_500_000 },
		{ plan: "Monthly plans", amount: 640_200_000 },
	];
	let hovered = $state<number | null>(null);
	const usd = (v: number) => `$${v.toLocaleString("en-US")}`;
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

{#snippet legend()}
	<div class="flex flex-col gap-4">
		<DonutChart
			data={visits}
			valueKey="visits"
			labelKey="source"
			xLabel="Source"
			colorKey="color"
			centerLabel="Visits"
			bind:hoveredIndex={hovered}
			height={220}
		/>
		<Legend
			items={visits.map((d) => ({ label: d.source, value: d.visits, color: d.color }))}
			bind:hoveredIndex={hovered}
			showValue
		/>
	</div>
{/snippet}

{#snippet small()}
	<DonutChart
		data={hours}
		valueKey="hours"
		labelKey="team"
		xLabel="Team"
		label="Hours by team"
		centerLabel=""
		height={120}
		innerRadius={34}
		outerRadius={52}
		formatValue={(v) => `${v} h`}
	/>
{/snippet}

{#snippet filled()}
	<DonutChart
		data={visits}
		valueKey="visits"
		labelKey="source"
		xLabel="Source"
		colorKey="color"
		centerLabel="Visits"
		fill="hatch"
		height={220}
	/>
{/snippet}

{#snippet long()}
	<DonutChart
		data={revenue}
		valueKey="amount"
		labelKey="plan"
		xLabel="Plan"
		centerLabel="Yearly revenue"
		formatValue={usd}
		height={220}
	/>
{/snippet}

{#snippet one()}
	<DonutChart
		data={[{ source: "Direct", visits: 4200 }]}
		valueKey="visits"
		labelKey="source"
		xLabel="Source"
		centerLabel="Visits"
		height={220}
	/>
{/snippet}

{#snippet empty()}
	<DonutChart data={[]} valueKey="visits" labelKey="source" height={220} />
{/snippet}

{#snippet loading()}
	<div class="flex h-55 items-center justify-center" role="status" aria-label="Loading visits">
		<Skeleton class="size-50 rounded-full" />
	</div>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-10">
			{@render row(
				legend,
				"With a legend",
				"The middle shows the total. Point at a slice or its row to read it, or use the arrow keys.",
			)}
			{@render row(small, "Small", "The middle keeps the figure and drops the label.")}
			{@render row(filled, "Pattern", "A pattern helps when two colours look alike.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-10">
			{@render row(
				long,
				"Big numbers",
				"The figure shrinks to fit the hole, and a long name takes 2 lines.",
			)}
			{@render row(one, "One slice", "A single slice draws the whole ring. The keyboard skips it.")}
			{@render row(
				empty,
				"No data",
				"Rows of zero draw no slice. With none left, the chart says so.",
			)}
			{@render row(loading, "Loading", "A skeleton of the same size holds the place.")}
		</ul>
	</section>
</div>
