<script lang="ts">
	import { TreemapChart } from "@heyramzi/ui/charts";

	// Where one week of a 9 person team went. Unbilled time takes a colour of its own.
	const hours = [
		{ label: "Client delivery", value: 164 },
		{ label: "Calls", value: 47 },
		{ label: "Revisions", value: 38 },
		{ label: "Unbilled admin", value: 33, color: "var(--chart-3)" },
		{ label: "Sales", value: 21 },
		{ label: "Hiring", value: 12 },
		{ label: "Learning", value: 6 },
	];
</script>

<TreemapChart
	data={hours}
	color="var(--chart-2)"
	xLabel="Work"
	yLabel="Time"
	label="Hours by kind of work"
	formatValue={(v) => `${v} h`}
	height={260}
/>
