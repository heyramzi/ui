<script lang="ts">
	import { HeatmapChart } from "@heyramzi/ui/charts";

	const weeks = ["7 Dec", "14 Dec", "21 Dec", "28 Dec", "4 Jan", "11 Jan", "18 Jan", "25 Jan"];
	// Hours booked for each person. A week off has no number, so its cell stays empty.
	const booked: Record<string, (number | null)[]> = {
		Amira: [38, 40, 22, null, 31, 36, 34, 28],
		Jonas: [32, 34, 18, null, 24, 26, 30, 22],
		Mei: [40, 44, 30, 12, 38, 42, 40, 36],
		Pedro: [24, 28, null, null, 20, 32, 26, 18],
		Sofie: [30, 26, 16, 8, 28, 24, 12, 10],
	};
	const cells = Object.entries(booked).flatMap(([y, row]) =>
		row.map((value, i) => ({ x: weeks[i], y, value })),
	);
</script>

<div class="w-full max-w-2xl">
	<HeatmapChart
		data={cells}
		color="var(--chart-6)"
		xLabel="Week"
		yLabel="Hours booked"
		formatValue={(v) => `${Math.round(v)} h`}
		showFigure={false}
		height={240}
		label="Hours booked for each person, by week"
	/>
</div>
