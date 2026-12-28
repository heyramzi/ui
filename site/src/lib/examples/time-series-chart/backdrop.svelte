<script lang="ts">
	import { TimeSeriesChart } from "@heyramzi/ui/charts";

	const data = Array.from({ length: 45 }, (_, i) => ({
		date: new Date(Date.UTC(2026, 9, 15 + i)).toISOString().slice(0, 10),
		value: Math.round(320 + i * 6 + Math.sin(i / 3) * 60),
	}));
</script>

<div class="w-full max-w-2xl">
	<TimeSeriesChart {data} label="Visits" color="var(--chart-2)" backdrop="grid" />
</div>
