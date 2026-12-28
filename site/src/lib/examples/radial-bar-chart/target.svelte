<script lang="ts">
	import { RadialBarChart } from "@heyramzi/ui/charts";

	const team = [
		{ label: "Lena", value: 82 },
		{ label: "Marcus", value: 74 },
		{ label: "Priya", value: 96, color: "var(--destructive)" },
		{ label: "Tom", value: 61 },
		{ label: "Aiko", value: 78 },
		{ label: "Diego", value: 45 },
		{ label: "Sofia", value: 88 },
	];
	const average = Math.round(team.reduce((sum, d) => sum + d.value, 0) / team.length);
</script>

<RadialBarChart
	data={team}
	max={100}
	resting={{ value: average, label: "Team average" }}
	formatValue={(v) => `${Math.round(v)}%`}
	xLabel="Person"
	yLabel="Billable hours"
	label="Billable share of hours per person in November"
	height={340}
/>
