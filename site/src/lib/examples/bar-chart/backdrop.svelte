<script lang="ts">
	import { BarChart } from "@heyramzi/ui/charts";

	const data = [
		{ team: "Design", planned: 32, unplanned: 9 },
		{ team: "Web", planned: 41, unplanned: 14 },
		{ team: "Mobile", planned: 27, unplanned: 6 },
		{ team: "Support", planned: 18, unplanned: 22 },
	];
</script>

<BarChart
	{data}
	xKey="team"
	series={[
		{ key: "planned", label: "Planned", color: "var(--chart-2)" },
		{ key: "unplanned", label: "Unplanned", color: "var(--chart-3)" },
	]}
	orientation="horizontal"
	fill="dither"
	backdrop="dots"
	height={240}
	label="Planned and unplanned hours per team"
/>
