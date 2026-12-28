<script lang="ts">
	import { BarChart } from "@heyramzi/ui/charts";

	const months = [
		{ month: "Jun", revenue: 44_700, margin: 31 },
		{ month: "Jul", revenue: 39_800, margin: 33 },
		{ month: "Aug", revenue: 34_100, margin: 29 },
		{ month: "Sep", revenue: 46_200, margin: 27 },
		{ month: "Oct", revenue: 49_500, margin: 24 },
		{ month: "Nov", revenue: 52_800, margin: 21 },
	];
	const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
</script>

<div class="w-full max-w-2xl">
	<BarChart
		data={months}
		xKey="month"
		yKey="revenue"
		xLabel="Month"
		yLabel="Revenue"
		color="var(--chart-2)"
		lines={[
			{
				key: "margin",
				label: "Margin",
				color: "var(--chart-3)",
				axis: "right",
				format: (v) => `${Math.round(v)}%`,
			},
		]}
		formatValue={money}
		height={280}
		label="Revenue and margin each month"
	/>
</div>
