<script lang="ts">
	import { TimeSeriesChart } from "@heyramzi/ui/charts";

	// 6 weeks of working days. On 18 November the whole team worked on one launch.
	const hours = [
		58, 61, 57, 63, 49, 60, 64, 59, 66, 52, 62, 65, 61, 68, 54, 63, 67, 64, 176, 71, 58, 62, 60, 66,
		51, 64, 69, 65, 70, 55,
	];
	const data = hours.map((value, i) => ({
		date: new Date(Date.UTC(2026, 9, 26 + i + Math.floor(i / 5) * 2)).toISOString().slice(0, 10),
		value,
	}));
</script>

<div class="w-full max-w-2xl">
	<!-- softMax sets the scale on the usual days, and yMin starts it near them. -->
	<TimeSeriesChart
		{data}
		label="Hours tracked"
		color="var(--chart-4)"
		softMax
		yMin={40}
		formatValue={(v) => `${Math.round(v)} h`}
		height={260}
	/>
</div>
