<script lang="ts">
	import { BarChart } from "@heyramzi/ui/charts";

	const months = [
		{ month: "Jan", revenue: 48_200, margin: 31 },
		{ month: "Feb", revenue: 51_600, margin: 34 },
		{ month: "Mar", revenue: 46_900, margin: 27 },
		{ month: "Apr", revenue: 58_300, margin: 36 },
		{ month: "May", revenue: 63_100, margin: 39 },
		{ month: "Jun", revenue: 60_400, margin: 33 },
		{ month: "Jul", revenue: 54_800, margin: 29 },
		{ month: "Aug", revenue: 67_500, margin: 41 },
	];
</script>

<BarChart
	data={months}
	xKey="month"
	yKey="revenue"
	yLabel="Revenue"
	color="var(--chart-2)"
	fill="hatch"
	lines={[
		{
			key: "margin",
			label: "Margin",
			color: "var(--chart-3)",
			axis: "right",
			format: (v) => `${Math.round(v)}%`,
		},
	]}
	formatValue={(v) => `$${v.toLocaleString("en")}`}
	label="Revenue and margin by month"
	height={280}
/>
