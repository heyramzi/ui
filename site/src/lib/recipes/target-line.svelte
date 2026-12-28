<script lang="ts">
	import { LineChart } from "@heyramzi/ui/charts";

	// The target moves up each quarter. December is still open, so its part of the line is dashed.
	const months = [
		{ revenue: 31_200, target: 32_000 },
		{ revenue: 33_800, target: 32_000 },
		{ revenue: 38_400, target: 32_000 },
		{ revenue: 36_900, target: 38_000 },
		{ revenue: 41_300, target: 38_000 },
		{ revenue: 44_700, target: 38_000 },
		{ revenue: 39_800, target: 42_000 },
		{ revenue: 34_100, target: 42_000 },
		{ revenue: 46_200, target: 42_000 },
		{ revenue: 49_500, target: 48_000 },
		{ revenue: 52_800, target: 48_000 },
		{ revenue: 47_600, target: 48_000 },
	];
	// Real dates, so the axis drops labels by itself on a narrow screen.
	const data = months.map((month, i) => ({ ...month, date: new Date(2026, i, 1) }));
	const monthOf = (date: unknown) => (date as Date).toLocaleDateString("en-US", { month: "short" });
	const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
</script>

<div class="w-full max-w-2xl">
	<LineChart
		{data}
		xKey="date"
		series={[
			{ key: "revenue", label: "Revenue", color: "var(--chart-2)" },
			{
				key: "target",
				label: "Target",
				color: "color-mix(in oklab, var(--muted-foreground) 65%, transparent)",
			},
		]}
		dashFromIndex={10}
		formatValue={money}
		formatX={monthOf}
		height={260}
		label="Monthly revenue against a target that moves each quarter"
	/>
</div>
