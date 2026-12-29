<script lang="ts">
	import type { Snippet } from "svelte";
	import { BarChart } from "@heyramzi/ui/charts";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Skeleton } from "@heyramzi/ui/shadcn/skeleton";

	const plans = [
		{ plan: "Free", users: 4200, mrr: 0 },
		{ plan: "Starter", users: 2650, mrr: 26500 },
		{ plan: "Pro", users: 1480, mrr: 43900 },
		{ plan: "Team", users: 720, mrr: 57600 },
		{ plan: "Scale", users: 310, mrr: 62000 },
	];

	const tasks = [
		{ week: "W1", done: 14, review: 5, late: 2 },
		{ week: "W2", done: 18, review: 4, late: 3 },
		{ week: "W3", done: 11, review: 8, late: 1 },
		{ week: "W4", done: 21, review: 6, late: 0 },
		{ week: "W5", done: 24, review: 3, late: 2 },
	];

	const sources = [
		{ source: "Word of mouth and referrals", deals: 42 },
		{ source: "Google search", deals: 31 },
		{ source: "YouTube", deals: 18 },
		{ source: "Partner agencies", deals: 9 },
	];

	const sales = [
		{ month: "Jan", revenue: 18200, margin: 22 },
		{ month: "Feb", revenue: 21400, margin: 26 },
		{ month: "Mar", revenue: 19800, margin: 24 },
		{ month: "Apr", revenue: 26100, margin: 31 },
		{ month: "May", revenue: 29300, margin: 34 },
		{ month: "Jun", revenue: 27700, margin: 29 },
	];

	const cash = [
		{ month: "Jan", net: 4200 },
		{ month: "Feb", net: 1800 },
		{ month: "Mar", net: -2600 },
		{ month: "Apr", net: -4100 },
		{ month: "May", net: 900 },
		{ month: "Jun", net: 3300 },
	];

	const flows = [
		{ month: "Jan", in: 18_400, out: 12_900, balance: 31_200 },
		{ month: "Feb", in: 15_100, out: 16_300, balance: 30_000 },
		{ month: "Mar", in: 21_700, out: 13_800, balance: 37_900 },
		{ month: "Apr", in: 12_600, out: 17_200, balance: 33_300 },
		{ month: "May", in: 24_300, out: 14_500, balance: 43_100 },
		{ month: "Jun", in: 22_800, out: 15_600, balance: 50_300 },
	];

	const daily = Array.from({ length: 30 }, (_, i) => ({
		day: `${i + 1} Nov`,
		revenue: 1_120_000 + ((i * 677) % 13) * 96_000,
	}));

	const euro = (v: number) => `${v < 0 ? "-" : ""}€${Math.abs(v).toLocaleString("en-GB")}`;
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="flex min-w-0 flex-col gap-4">
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
		{@render part()}
	</li>
{/snippet}

{#snippet upright()}
	<BarChart
		data={plans}
		xKey="plan"
		yKey="users"
		yLabel="Users"
		details={(d) => [{ label: "Revenue", value: euro(d.mrr) }]}
		label="Users by plan"
		height={200}
	/>
{/snippet}

{#snippet stacked()}
	<BarChart
		data={tasks}
		xKey="week"
		series={[
			{ key: "done", label: "Done", color: "var(--chart-1)" },
			{ key: "review", label: "In review", color: "var(--chart-2)" },
			{ key: "late", label: "Late", color: "var(--chart-3)" },
		]}
		label="Tasks by week"
		height={200}
	/>
{/snippet}

{#snippet grouped()}
	<BarChart
		data={flows}
		xKey="month"
		series={[
			{ key: "in", label: "Cash in", color: "var(--chart-2)" },
			{ key: "out", label: "Cash out", color: "var(--chart-3)" },
		]}
		stacked={false}
		lines={[{ key: "balance", label: "Balance", color: "var(--chart-1)" }]}
		showFigure={false}
		showLegend
		formatValue={euro}
		label="Cash in, cash out and balance by month"
		height={200}
	/>
{/snippet}

{#snippet sideways()}
	<BarChart
		data={sources}
		xKey="source"
		yKey="deals"
		yLabel="Deals"
		orientation="horizontal"
		leftPadding={176}
		color="var(--chart-2)"
		label="Deals by source"
		height={200}
	/>
{/snippet}

{#snippet lines()}
	<BarChart
		data={sales}
		xKey="month"
		yKey="revenue"
		yLabel="Revenue"
		formatValue={euro}
		lines={[{ key: "margin", label: "Margin", axis: "right", format: (v) => `${v}%` }]}
		label="Revenue and margin"
		height={200}
	/>
{/snippet}

{#snippet pattern()}
	<BarChart
		data={plans}
		xKey="plan"
		yKey="users"
		yLabel="Users"
		color="var(--chart-4)"
		fill="hatch"
		label="Users by plan, hatched"
		height={200}
	/>
{/snippet}

{#snippet target()}
	<BarChart
		data={tasks}
		xKey="week"
		yKey="done"
		yLabel="Done"
		reference={{ value: 20, label: "Goal 20" }}
		label="Tasks done against the goal"
		height={200}
	/>
{/snippet}

{#snippet negative()}
	<BarChart
		data={cash}
		xKey="month"
		yKey="net"
		yLabel="Net cash"
		colorOf={(d) => (d.net < 0 ? "var(--destructive)" : "var(--chart-1)")}
		formatValue={euro}
		label="Net cash by month"
		height={200}
	/>
{/snippet}

{#snippet many()}
	<BarChart
		data={daily}
		xKey="day"
		yKey="revenue"
		yLabel="Revenue"
		formatValue={euro}
		label="Revenue by day"
		height={200}
	/>
{/snippet}

{#snippet single()}
	<BarChart
		data={plans.slice(0, 1)}
		xKey="plan"
		yKey="users"
		yLabel="Users"
		label="Users on the free plan"
		height={200}
	/>
{/snippet}

{#snippet zero()}
	<BarChart
		data={plans.map((d) => ({ ...d, users: 0 }))}
		xKey="plan"
		yKey="users"
		yLabel="Users"
		label="Users by plan, before launch"
		height={200}
	/>
{/snippet}

{#snippet loading()}
	<div class="flex flex-col gap-2" role="status" aria-label="Loading users">
		<Skeleton class="h-10 w-24" />
		<Skeleton class="h-50 w-full" />
	</div>
{/snippet}

{#snippet empty()}
	<BarChart data={[]} xKey="plan" yKey="users" label="Users by plan" height={200} />
{/snippet}

<div class="@container flex w-full max-w-5xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="grid grid-cols-1 gap-x-12 gap-y-10 @3xl:grid-cols-2">
			{@render row(upright, "Upright", "Point at a bar, or press the arrow keys, to read it.")}
			{@render row(stacked, "Stacked", "Each bar is the sum of its parts.")}
			{@render row(grouped, "Side by side", "Point at a name to pick its bars or its line out.")}
			{@render row(sideways, "Sideways", "Long names have room on the left.")}
			{@render row(lines, "With a line", "The line reads on the right, in its own unit.")}
			{@render row(
				pattern,
				"Pattern fill",
				"A hatch keeps its shape when colours are hard to tell apart.",
			)}
			{@render row(target, "With a goal", "The scale always reaches the goal line.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="grid grid-cols-1 gap-x-12 gap-y-10 @3xl:grid-cols-2">
			{@render row(negative, "Below zero", "A loss hangs from the zero line, and it can turn red.")}
			{@render row(
				many,
				"Many bars, big numbers",
				"The scale shortens its numbers and skips names that would touch.",
			)}
			{@render row(single, "One bar", "A lone bar keeps the same scale and the same tooltip.")}
			{@render row(zero, "All zero", "The bars are flat, and the scale still reads from 0.")}
			{@render row(loading, "Loading", "A skeleton holds the chart's place, so nothing jumps.")}
			{@render row(empty, "Empty", "The chart says it has no data and keeps its height.")}
		</ul>
	</section>
</div>
