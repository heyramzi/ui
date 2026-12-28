<script lang="ts">
	import { RadialBarChart } from "@heyramzi/ui/charts";

	const leads = [
		{ label: "Jan", value: 42 },
		{ label: "Feb", value: 38 },
		{ label: "Mar", value: 51 },
		{ label: "Apr", value: 47 },
		{ label: "May", value: 63 },
		{ label: "Jun", value: 44 },
		{ label: "Jul", value: 29 },
		{ label: "Aug", value: 17 },
		{ label: "Sep", value: 58 },
		{ label: "Oct", value: 71 },
		{ label: "Nov", value: 66 },
		{ label: "Dec", value: 24 },
	];
</script>

<RadialBarChart
	data={leads}
	color="var(--chart-2)"
	xLabel="Month"
	yLabel="New leads"
	label="New leads per month in 2026"
	height={380}
/>
