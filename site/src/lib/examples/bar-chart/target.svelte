<script lang="ts">
	import { BarChart } from "@heyramzi/ui/charts";

	const people = [
		{ name: "Amira", hours: 31 },
		{ name: "Jonas", hours: 27 },
		{ name: "Mei", hours: 34 },
		{ name: "Pedro", hours: 22 },
	];
	const weeks = [
		{ week: "W45", hours: 104 },
		{ week: "W46", hours: 118 },
		{ week: "W47", hours: 126 },
		{ week: "W48", hours: 114 },
	];
	const hours = (v: number) => `${v} h`;
</script>

<div class="grid w-full gap-10 sm:grid-cols-2">
	<BarChart
		data={weeks}
		xKey="week"
		yKey="hours"
		yLabel="Billed"
		color="var(--chart-2)"
		reference={{ value: 120, label: "Goal 120 h" }}
		formatValue={hours}
		label="Hours billed each week"
	/>
	<BarChart
		data={people}
		orientation="horizontal"
		xKey="name"
		yKey="hours"
		yLabel="Billed"
		color="var(--chart-2)"
		reference={{ value: 30, label: "Goal 30 h" }}
		formatValue={hours}
		label="Hours billed by person"
	/>
</div>
