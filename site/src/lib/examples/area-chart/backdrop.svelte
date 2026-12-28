<script lang="ts">
	import { AreaChart } from "@heyramzi/ui/charts";

	const data = [
		{ week: "W1", hours: 118 },
		{ week: "W2", hours: 132 },
		{ week: "W3", hours: 126 },
		{ week: "W4", hours: 149 },
		{ week: "W5", hours: 161 },
		{ week: "W6", hours: 154 },
		{ week: "W7", hours: 178 },
	];
</script>

<AreaChart
	{data}
	xKey="week"
	series={[{ key: "hours", label: "Hours logged", color: "var(--chart-2)" }]}
	fill="dither"
	backdrop="grid"
	height={240}
	label="Hours logged per week"
/>
