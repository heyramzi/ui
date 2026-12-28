<script lang="ts">
	import { LineChart } from "@heyramzi/ui/charts";

	// The share of new users who came back, before and after the first week changed in September.
	const weeks = [
		{ week: "Week 1", before: 46, after: 60 },
		{ week: "Week 2", before: 35, after: 49 },
		{ week: "Week 3", before: 29, after: 42 },
		{ week: "Week 4", before: 25, after: 36 },
	];
</script>

<div class="w-full max-w-2xl">
	<LineChart
		data={weeks}
		xKey="week"
		xLabel="Weeks after sign-up"
		series={[
			{ key: "after", label: "Joined since September", color: "var(--chart-2)" },
			{
				key: "before",
				label: "Joined before",
				color: "color-mix(in oklab, var(--muted-foreground) 65%, transparent)",
			},
		]}
		showMarkers
		formatValue={(v) => `${Math.round(v)}%`}
		height={260}
		label="Share of new users who came back each week, before and after the change"
	/>
</div>
