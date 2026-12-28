<script lang="ts">
	import { HeatmapChart } from "@heyramzi/ui/charts";

	// The share of each month's new users who came back. A newer group has fewer weeks to show.
	const groups: Record<string, number[]> = {
		June: [46, 34, 28, 25, 23, 22],
		July: [44, 33, 27, 23, 22, 21],
		August: [48, 37, 31, 28, 26],
		September: [57, 45, 39, 36],
		October: [61, 49, 44],
		November: [63, 52],
	};
	const cells = Object.entries(groups).flatMap(([month, shares]) =>
		Array.from({ length: 6 }, (_, week) => ({
			x: `Week ${week + 1}`,
			y: month,
			value: shares[week] ?? null,
		})),
	);
</script>

<div class="w-full max-w-2xl">
	<HeatmapChart
		data={cells}
		color="var(--chart-2)"
		xLabel="Week"
		yLabel="Users who came back"
		formatValue={(v) => `${Math.round(v)}%`}
		showFigure={false}
		height={260}
		label="Share of new users who came back, by sign-up month"
	/>
</div>
