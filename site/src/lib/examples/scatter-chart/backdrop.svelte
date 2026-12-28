<script lang="ts">
	import { ScatterChart } from "@heyramzi/ui/charts";

	const data = [
		{ hours: 40, margin: 42 },
		{ hours: 75, margin: 38 },
		{ hours: 110, margin: 47 },
		{ hours: 160, margin: 29 },
		{ hours: 210, margin: 33 },
		{ hours: 260, margin: 18 },
		{ hours: 320, margin: 21 },
	];
</script>

<div class="w-full max-w-2xl">
	<ScatterChart
		{data}
		xKey="hours"
		yKey="margin"
		xLabel="Hours"
		yLabel="Margin"
		formatY={(v) => `${v}%`}
		color="var(--chart-2)"
		backdrop="dots"
		label="Hours against margin"
	/>
</div>
