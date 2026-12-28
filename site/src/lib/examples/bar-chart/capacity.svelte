<script lang="ts">
	import { BarChart } from "@heyramzi/ui/charts";

	// Hours the team booked each week, against the hours it had. Week 34 was a holiday.
	const weeks = [
		{ week: "W31", client: 212, internal: 48, capacity: 288 },
		{ week: "W32", client: 236, internal: 41, capacity: 288 },
		{ week: "W33", client: 251, internal: 52, capacity: 288 },
		{ week: "W34", client: 148, internal: 30, capacity: 192 },
		{ week: "W35", client: 243, internal: 57, capacity: 288 },
		{ week: "W36", client: 268, internal: 49, capacity: 324 },
		{ week: "W37", client: 279, internal: 38, capacity: 324 },
	];
</script>

<BarChart
	data={weeks}
	xKey="week"
	series={[
		{ key: "client", label: "Client work", color: "var(--chart-2)" },
		{ key: "internal", label: "Internal", color: "var(--chart-6)" },
	]}
	lines={[{ key: "capacity", label: "Capacity", color: "var(--chart-3)" }]}
	formatValue={(v) => `${Math.round(v)} h`}
	label="Booked hours against capacity"
	height={280}
/>
