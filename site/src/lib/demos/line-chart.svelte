<script lang="ts">
	import type { Snippet } from "svelte";
	import { LineChart } from "@heyramzi/ui/charts";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Skeleton } from "@heyramzi/ui/shadcn/skeleton";
	import { ChatCircle, MagnifyingGlass } from "phosphor-svelte";

	const week = [
		{ day: "Mon", visits: 1240, signups: 620, trials: 180 },
		{ day: "Tue", visits: 1480, signups: 710, trials: 260 },
		{ day: "Wed", visits: 1390, signups: 640, trials: 240 },
		{ day: "Thu", visits: 1810, signups: 905, trials: 310 },
		{ day: "Fri", visits: 2090, signups: 980, trials: 420 },
		{ day: "Sat", visits: 1760, signups: 760, trials: 290 },
		{ day: "Sun", visits: 1950, signups: 890, trials: 380 },
	];

	const cash = [
		{ month: "Jan", net: 4200 },
		{ month: "Feb", net: 1800 },
		{ month: "Mar", net: -2600 },
		{ month: "Apr", net: -4100 },
		{ month: "May", net: -900 },
		{ month: "Jun", net: 3300 },
		{ month: "Jul", net: 5200 },
	];

	const outage = [
		{ day: "Mon", web: 320, api: 210 },
		{ day: "Tue", web: 340, api: 225 },
		{ day: "Wed", web: 310, api: null },
		{ day: "Thu", web: 365, api: null },
		{ day: "Fri", web: 390, api: 260 },
		{ day: "Sat", web: 300, api: 205 },
		{ day: "Sun", web: 330, api: 230 },
	];

	const mentions = [
		{ week: "3 Nov", chat: 0.18, search: 0.42 },
		{ week: "10 Nov", chat: 0.24, search: null },
		{ week: "17 Nov", chat: null, search: 0.47 },
		{ week: "24 Nov", chat: null, search: 0.55 },
		{ week: "1 Dec", chat: 0.36, search: 0.52 },
		{ week: "8 Dec", chat: 0.41, search: 0.63 },
	];

	const arr = [2021, 2022, 2023, 2024, 2025, 2026].map((year, i) => ({
		year: `Fiscal year ${year}`,
		arr: [1_250_000, 2_480_000, 4_900_000, 7_350_000, 10_800_000, 14_620_000][i],
	}));

	const loans = Array.from({ length: 13 }, (_, i) => ({
		date: new Date(2022 + i, 0, 1),
		flat: Math.max(0, 320_000 - i * 27_000),
		office: i < 2 ? null : Math.max(0, 180_000 - (i - 2) * 24_000),
	}));

	const onTime = [
		{ week: "W1", support: 0.72, design: 0.91, jobs: 64 },
		{ week: "W2", support: 0.78, design: 0.88, jobs: 71 },
		{ week: "W3", support: 0.75, design: 0.94, jobs: 58 },
		{ week: "W4", support: 0.84, design: 0.93, jobs: 77 },
		{ week: "W5", support: 0.86, design: 0.96, jobs: 69 },
		{ week: "W6", support: 0.89, design: 0.95, jobs: 80 },
	];
	const mean = (key: "support" | "design") =>
		onTime.reduce((sum, d) => sum + d[key], 0) / onTime.length;

	const percent = (v: number) => `${Math.round(v * 100)}%`;
	const year = (d: unknown) => String((d as Date).getFullYear());
	const month = (d: unknown) =>
		(d as Date).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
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

{#snippet one()}
	<LineChart
		data={week}
		xKey="day"
		series={[{ key: "visits", label: "Visits" }]}
		label="Visits this week"
		height={200}
	/>
{/snippet}

{#snippet several()}
	<LineChart
		data={week}
		xKey="day"
		series={[
			{ key: "visits", label: "Visits" },
			{ key: "signups", label: "Signups" },
			{ key: "trials", label: "Trials" },
		]}
		area={false}
		label="Visits, signups and trials this week"
		height={200}
	/>
{/snippet}

{#snippet progress()}
	<LineChart
		data={week}
		xKey="day"
		series={[{ key: "signups", label: "Signups", color: "var(--chart-2)" }]}
		showMarkers
		dashFromIndex={5}
		label="Signups this week"
		height={200}
	/>
{/snippet}

{#snippet target()}
	<LineChart
		data={week}
		xKey="day"
		series={[{ key: "visits", label: "Visits" }]}
		reference={{ value: 1500, label: "Goal 1,500" }}
		label="Visits against the goal"
		height={200}
	/>
{/snippet}

{#snippet ahead()}
	<LineChart
		data={loans}
		xKey="date"
		series={[
			{ key: "flat", label: "Flat" },
			{ key: "office", label: "Office" },
		]}
		area={false}
		showFigure={false}
		showLegend
		showTotal
		showMissing={false}
		xReference={{ value: new Date(2026, 5, 15), label: "Today" }}
		formatValue={euro}
		formatX={month}
		formatTick={year}
		xTicks={6}
		label="Left to pay on each loan"
		height={200}
	/>
{/snippet}

{#snippet share()}
	<LineChart
		data={onTime}
		xKey="week"
		series={[
			{ key: "design", label: "Design" },
			{ key: "support", label: "Support" },
		]}
		area={false}
		showMarkers
		yMax={1}
		resting={{
			values: { design: mean("design"), support: mean("support") },
			label: "Six-week average",
		}}
		details={(d) => [{ label: "Jobs", value: String(d.jobs) }]}
		formatValue={percent}
		label="Jobs delivered on time"
		height={200}
	/>
{/snippet}

{#snippet negative()}
	<LineChart
		data={cash}
		xKey="month"
		series={[{ key: "net", label: "Net cash" }]}
		formatValue={euro}
		label="Net cash by month"
		height={200}
	/>
{/snippet}

{#snippet gap()}
	<LineChart
		data={outage}
		xKey="day"
		series={[
			{ key: "web", label: "Web" },
			{ key: "api", label: "API" },
		]}
		formatValue={(v) => `${v} ms`}
		label="Response speed this week"
		height={200}
	/>
{/snippet}

{#snippet joined()}
	<LineChart
		data={mentions}
		xKey="week"
		series={[
			{ key: "chat", label: "Chat answers" },
			{ key: "search", label: "Search answers" },
		]}
		area={false}
		joinGaps
		showMarkers
		yTicks={[0, 0.5, 1]}
		showFigure={false}
		showLegend
		formatValue={percent}
		label="Answers that name us"
		height={200}
	>
		{#snippet legendIcon(s)}
			{#if s.key === "chat"}<ChatCircle size={14} />{:else}<MagnifyingGlass size={14} />{/if}
		{/snippet}
	</LineChart>
{/snippet}

{#snippet big()}
	<LineChart
		data={arr}
		xKey="year"
		series={[{ key: "arr", label: "Revenue" }]}
		formatValue={euro}
		label="Yearly revenue"
		height={200}
	/>
{/snippet}

{#snippet single()}
	<LineChart
		data={week.slice(0, 1)}
		xKey="day"
		series={[{ key: "visits", label: "Visits" }]}
		label="Visits on the first day"
		height={200}
	/>
{/snippet}

{#snippet loading()}
	<div class="flex flex-col gap-2" role="status" aria-label="Loading visits">
		<Skeleton class="h-10 w-24" />
		<Skeleton class="h-50 w-full" />
	</div>
{/snippet}

{#snippet empty()}
	<LineChart
		data={[]}
		xKey="day"
		series={[{ key: "visits", label: "Visits" }]}
		label="Visits this week"
		height={200}
	/>
{/snippet}

<div class="@container flex w-full max-w-5xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="grid grid-cols-1 gap-x-12 gap-y-10 @3xl:grid-cols-2">
			{@render row(one, "One line", "Point at a day, or press the arrow keys, to read its value.")}
			{@render row(several, "Several lines", "The numbers on top wear each line's colour.")}
			{@render row(progress, "Still in progress", "The last part is dashed until the day ends.")}
			{@render row(target, "With a goal", "The scale always reaches the goal line.")}
			{@render row(
				ahead,
				"Past and future",
				"A line marks today. Point at a year to add up the loans open then.",
			)}
			{@render row(
				share,
				"Shares",
				"The scale ends at 100%, and the numbers on top rest on the average.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="grid grid-cols-1 gap-x-12 gap-y-10 @3xl:grid-cols-2">
			{@render row(negative, "Below zero", "A solid line marks zero when a value drops under it.")}
			{@render row(
				gap,
				"Missing days",
				"The line breaks where nobody measured. It never drops to 0.",
			)}
			{@render row(
				joined,
				"Missing weeks, joined",
				"The line runs on to the next check. Dots mark the weeks that have one.",
			)}
			{@render row(
				big,
				"Big numbers and long names",
				"The scale shortens its numbers, and names that would touch are skipped.",
			)}
			{@render row(single, "One point", "A single value is a dot, since a line needs two.")}
			{@render row(loading, "Loading", "A skeleton holds the chart's place, so nothing jumps.")}
			{@render row(empty, "Empty", "The chart says it has no data and keeps its height.")}
		</ul>
	</section>
</div>
