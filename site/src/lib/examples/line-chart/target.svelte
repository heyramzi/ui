<script lang="ts">
	import { LineChart } from "@heyramzi/ui/charts";

	const data = [
		{ month: "Jun", days: 34 },
		{ month: "Jul", days: 31 },
		{ month: "Aug", days: 38 },
		{ month: "Sep", days: 27 },
		{ month: "Oct", days: 24 },
		{ month: "Nov", days: 21 },
	];
</script>

<div class="w-full max-w-2xl">
	<LineChart
		{data}
		xKey="month"
		series={[{ key: "days", label: "Days to get paid", color: "var(--chart-2)" }]}
		reference={{ value: 30, label: "Terms 30 days" }}
		area={false}
		label="Days to get paid each month"
	/>
</div>
