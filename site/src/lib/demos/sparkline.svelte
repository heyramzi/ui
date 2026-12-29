<script lang="ts">
	import type { Snippet } from "svelte";
	import { Sparkline } from "@heyramzi/ui/charts";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Skeleton } from "@heyramzi/ui/shadcn/skeleton";

	const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"];
	const over = (values: (number | null)[]) => values.map((v, i) => ({ month: months[i], v }));

	const signups = over([310, 402, 368, 504, 541, 620, 603, 742, 801]);
	const churn = over([8, 7.2, 7.5, 6, 5.6, 5, 4.2, 4.4, 3]);
	const net = over([420, 180, -260, -410, -90, 330, 520, 610, 480]);
	const gaps = over([310, 402, 368, null, null, 620, 603, 742, 801]);
	const flat = over([12, 12, 12, 12, 12, 12, 12, 12, 12]);
	const revenue = over([
		1_250_000, 1_480_000, 1_390_000, 1_735_000, 1_920_000, 2_240_000, 2_110_000, 2_480_000,
		2_765_000,
	]);

	const euro = (v: number) => `€${v.toLocaleString("en-GB")}`;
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

{#snippet line()}
	<Sparkline data={signups} xKey="month" yKey="v" yLabel="Signups" label="Signups" />
{/snippet}

{#snippet last()}
	<Sparkline
		data={churn}
		xKey="month"
		yKey="v"
		yLabel="Churn"
		label="Churn"
		color="var(--chart-4)"
		formatValue={(v) => `${v}%`}
		showLast
	/>
{/snippet}

{#snippet bars()}
	<Sparkline
		data={signups}
		xKey="month"
		yKey="v"
		yLabel="Orders"
		label="Orders"
		variant="bar"
		color="var(--chart-2)"
	/>
{/snippet}

{#snippet foot()}
	<div class="overflow-hidden rounded-lg shadow-card">
		<div class="px-4 pt-3 pb-2">
			<p class="text-xs text-muted-foreground">Signups</p>
			<p class="text-lg font-semibold tabular-nums">801</p>
		</div>
		<Sparkline
			data={signups}
			xKey="month"
			yKey="v"
			yLabel="Signups"
			label="Signups in the card"
			height={48}
			bleed
		/>
	</div>
{/snippet}

{#snippet bare()}
	<div class="flex items-center gap-4 text-sm">
		<span class="flex-1">Signups</span>
		<div class="w-20"><Sparkline data={signups} xKey="month" yKey="v" height={24} bare /></div>
		<span class="tabular-nums">801</span>
	</div>
{/snippet}

{#snippet negative()}
	<Sparkline
		data={net}
		xKey="month"
		yKey="v"
		yLabel="Net cash"
		label="Net cash"
		variant="bar"
		showLast
	/>
{/snippet}

{#snippet gap()}
	<Sparkline data={gaps} xKey="month" yKey="v" yLabel="Visits" label="Visits" showLast />
{/snippet}

{#snippet still()}
	<Sparkline data={flat} xKey="month" yKey="v" yLabel="Seats" label="Seats" showLast />
{/snippet}

{#snippet big()}
	<Sparkline
		data={revenue}
		xKey="month"
		yKey="v"
		yLabel="Revenue"
		label="Revenue"
		formatValue={euro}
		showLast
	/>
{/snippet}

{#snippet single()}
	<Sparkline
		data={signups.slice(0, 1)}
		xKey="month"
		yKey="v"
		yLabel="Signups"
		label="Signups in the first month"
		showLast
	/>
{/snippet}

{#snippet loading()}
	<div role="status" aria-label="Loading signups"><Skeleton class="h-11 w-full" /></div>
{/snippet}

{#snippet empty()}
	<Sparkline data={[]} xKey="month" yKey="v" label="Signups" />
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				line,
				"A line",
				"The dot marks the latest value. Point at the line to read a month.",
			)}
			{@render row(
				last,
				"With its value",
				"The number is the latest one, or the one you point at.",
			)}
			{@render row(bars, "Bars", "Bars suit a total per month. A line suits a level that moves.")}
			{@render row(
				foot,
				"In a card",
				"The line runs to the card's edges and still answers the pointer.",
			)}
			{@render row(
				bare,
				"Drawing only",
				"The row already says the number, so the line has no tooltip.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(negative, "Below zero", "A loss hangs from a thin line at zero.")}
			{@render row(gap, "Missing months", "The line breaks where nobody measured.")}
			{@render row(still, "No change", "The same value every month is a flat line.")}
			{@render row(big, "Big numbers", "The number keeps its full width, and the line gives way.")}
			{@render row(single, "One point", "A single value is a dot.")}
			{@render row(loading, "Loading", "A skeleton holds the line's place, so nothing jumps.")}
			{@render row(empty, "Empty", "The chart says it has no data and keeps its height.")}
		</ul>
	</section>
</div>
