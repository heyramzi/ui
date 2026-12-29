<script lang="ts">
	import type { Snippet } from "svelte";
	import { AreaChart } from "@heyramzi/ui/charts";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Skeleton } from "@heyramzi/ui/shadcn/skeleton";

	const year = [
		{ month: "Jan", revenue: 3200, cost: 1800, visits: 14200 },
		{ month: "Feb", revenue: 4100, cost: 2100, visits: 15900 },
		{ month: "Mar", revenue: 3800, cost: 2400, visits: 21400 },
		{ month: "Apr", revenue: 5300, cost: 2600, visits: 19800 },
		{ month: "May", revenue: 6100, cost: 3000, visits: 26100 },
		{ month: "Jun", revenue: 7200, cost: 3300, visits: 24700 },
		{ month: "Jul", revenue: 6900, cost: 3100, visits: 31200 },
		{ month: "Aug", revenue: 8100, cost: 3600, visits: 33800 },
	];

	const hours = [
		{ week: "W1", design: 32, build: 48, support: 12 },
		{ week: "W2", design: 28, build: 56, support: 15 },
		{ week: "W3", design: 36, build: 61, support: 9 },
		{ week: "W4", design: 22, build: 70, support: 18 },
		{ week: "W5", design: 18, build: 74, support: 22 },
		{ week: "W6", design: 25, build: 66, support: 14 },
	];

	const profit = year.map((d, i) => ({
		month: d.month,
		profit: [2400, 900, -1800, -3200, -1100, 1600, 3900, 5200][i],
	}));

	const visitors = Array.from({ length: 30 }, (_, i) => ({
		date: new Date(2026, 10, i + 1),
		visitors: i > 11 && i < 17 ? null : 420 + i * 9 + ((i * 37) % 90),
	}));

	const flat = [
		{ year: "2020", value: 240_000, debt: 212_000 },
		{ year: "2021", value: 251_000, debt: 203_000 },
		{ year: "2022", value: 268_000, debt: 193_000 },
		{ year: "2023", value: 262_000, debt: 183_000 },
		{ year: "2024", value: 271_000, debt: 164_000 },
		{ year: "2025", value: 284_000, debt: 151_000 },
		{ year: "2026", value: 296_000, debt: 138_000 },
	];

	const euro = (v: number) => `${v < 0 ? "-" : ""}€${Math.abs(v).toLocaleString("en-GB")}`;
	const day = (d: unknown) =>
		(d as Date).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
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

{#snippet layered()}
	<AreaChart
		data={year}
		xKey="month"
		series={[
			{ key: "revenue", label: "Revenue" },
			{ key: "cost", label: "Cost", color: "var(--chart-3)" },
		]}
		formatValue={euro}
		label="Revenue and cost"
		height={200}
	/>
{/snippet}

{#snippet stacked()}
	<AreaChart
		data={hours}
		xKey="week"
		series={[
			{ key: "design", label: "Design" },
			{ key: "build", label: "Build" },
			{ key: "support", label: "Support" },
		]}
		stacked
		formatValue={(v) => `${v} h`}
		label="Hours by team"
		height={200}
	/>
{/snippet}

{#snippet axes()}
	<AreaChart
		data={year}
		xKey="month"
		series={[
			{ key: "revenue", label: "Revenue" },
			{ key: "visits", label: "Visits", axis: "right" },
		]}
		label="Revenue and visits"
		height={200}
	/>
{/snippet}

{#snippet pattern()}
	<AreaChart
		data={year}
		xKey="month"
		series={[{ key: "revenue", label: "Revenue", color: "var(--chart-2)" }]}
		fill="dither"
		backdrop="grid"
		resting={{ value: 44700, label: "Total" }}
		formatValue={euro}
		label="Revenue"
		height={200}
	/>
{/snippet}

{#snippet against()}
	<AreaChart
		data={flat}
		xKey="year"
		series={[
			{ key: "value", label: "Value", color: "var(--chart-2)" },
			{ key: "debt", label: "Debt", color: "var(--destructive)", dashed: true, area: false },
		]}
		showFigure={false}
		showLegend
		xReference={{ value: "2023", label: "New loan" }}
		details={(d) => [
			{
				label: "Owned",
				value: `${euro(d.value - d.debt)} (${Math.round((1 - d.debt / d.value) * 100)}%)`,
			},
		]}
		formatValue={euro}
		label="Value of the flat and what is left to pay"
		height={200}
	/>
{/snippet}

{#snippet fills()}
	<div class="flex min-h-68 flex-col">
		<AreaChart
			data={hours}
			xKey="week"
			series={[
				{ key: "design", label: "Design" },
				{ key: "build", label: "Build" },
				{ key: "support", label: "Support" },
			]}
			stacked
			showFigure={false}
			showLegend
			showTotal
			formatValue={(v) => `${v} h`}
			label="Hours by team, with their total"
			height="fill"
		/>
	</div>
{/snippet}

{#snippet negative()}
	<AreaChart
		data={profit}
		xKey="month"
		series={[{ key: "profit", label: "Profit" }]}
		formatValue={euro}
		label="Profit by month"
		height={200}
	/>
{/snippet}

{#snippet gap()}
	<AreaChart
		data={visitors}
		xKey="date"
		series={[{ key: "visitors", label: "Visitors", color: "var(--chart-4)" }]}
		formatX={day}
		label="Visitors in November"
		height={200}
	/>
{/snippet}

{#snippet big()}
	<AreaChart
		data={year.map((d) => ({ month: `${d.month} 2026`, revenue: d.revenue * 14_300 }))}
		xKey="month"
		series={[{ key: "revenue", label: "Revenue" }]}
		formatValue={euro}
		label="Group revenue"
		height={200}
	/>
{/snippet}

{#snippet single()}
	<AreaChart
		data={year.slice(0, 1)}
		xKey="month"
		series={[{ key: "revenue", label: "Revenue" }]}
		formatValue={euro}
		label="Revenue in the first month"
		height={200}
	/>
{/snippet}

{#snippet loading()}
	<div class="flex flex-col gap-2" role="status" aria-label="Loading revenue">
		<Skeleton class="h-10 w-24" />
		<Skeleton class="h-50 w-full" />
	</div>
{/snippet}

{#snippet empty()}
	<AreaChart
		data={[]}
		xKey="month"
		series={[{ key: "revenue", label: "Revenue" }]}
		label="Revenue"
		height={200}
	/>
{/snippet}

<div class="@container flex w-full max-w-5xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="grid grid-cols-1 gap-x-12 gap-y-10 @3xl:grid-cols-2">
			{@render row(layered, "Layered", "Each area starts at zero, so you compare their heights.")}
			{@render row(stacked, "Stacked", "Each area sits on the one below, so the top is the sum.")}
			{@render row(axes, "Two scales", "The second series reads on the right, in its own colour.")}
			{@render row(
				pattern,
				"Pattern fill",
				"The number on top is the total until you point at a month.",
			)}
			{@render row(
				against,
				"One area, one line",
				"The debt is a dashed line with no fill, so the two colours never mix.",
			)}
			{@render row(
				fills,
				"As tall as its panel",
				"The chart takes the height that's left. Point at a week to add the teams up.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="grid grid-cols-1 gap-x-12 gap-y-10 @3xl:grid-cols-2">
			{@render row(
				negative,
				"Below zero",
				"The fill hangs from the zero line when a month loses money.",
			)}
			{@render row(
				gap,
				"Missing days",
				"The area stops where nobody measured. It never drops to 0.",
			)}
			{@render row(
				big,
				"Big numbers",
				"The scale shortens its numbers. The number on top stays whole.",
			)}
			{@render row(single, "One point", "A single value is a dot, since an area needs two.")}
			{@render row(loading, "Loading", "A skeleton holds the chart's place, so nothing jumps.")}
			{@render row(empty, "Empty", "The chart says it has no data and keeps its height.")}
		</ul>
	</section>
</div>
