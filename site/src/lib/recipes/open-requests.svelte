<script lang="ts">
	import { LineChart } from "@heyramzi/ui/charts";

	const weeks = [
		{ week: "W42", opened: 36, closed: 34 },
		{ week: "W43", opened: 41, closed: 35 },
		{ week: "W44", opened: 47, closed: 38 },
		{ week: "W45", opened: 52, closed: 36 },
		{ week: "W46", opened: 49, closed: 41 },
		{ week: "W47", opened: 44, closed: 46 },
		{ week: "W48", opened: 38, closed: 51 },
	];
</script>

<!-- The crossing matters more than any one value, so dots take the place of the grid lines. -->
<div class="w-full max-w-2xl">
	<LineChart
		data={weeks}
		xKey="week"
		series={[
			{ key: "opened", label: "Opened", color: "var(--chart-3)" },
			{ key: "closed", label: "Closed", color: "var(--chart-2)" },
		]}
		area={false}
		backdrop="dots"
		height={260}
		label="Requests opened and closed each week"
	/>
</div>
