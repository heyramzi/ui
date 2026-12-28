<script lang="ts">
	import { AreaChart } from "@heyramzi/ui/charts";

	const data = [
		{ month: "Jan", now: 42, before: 38 },
		{ month: "Feb", now: 47, before: 41 },
		{ month: "Mar", now: 55, before: 44 },
		{ month: "Apr", now: 51, before: 49 },
		{ month: "May", now: 58, before: 46 },
		{ month: "Jun", now: 64, before: 52 },
		{ month: "Jul", now: 49, before: 47 },
		{ month: "Aug", now: 36, before: 39 },
		{ month: "Sep", now: 61, before: 50 },
		{ month: "Oct", now: 68, before: 54 },
		{ month: "Nov", now: 72, before: 57 },
		{ month: "Dec", now: 59, before: 45 },
	];
	const sum = (key: "now" | "before") => data.reduce((total, d) => total + d[key], 0);
</script>

<div class="w-full max-w-2xl">
	<!-- The resting figures are the year's totals, so they work as the legend too. -->
	<AreaChart
		{data}
		xKey="month"
		series={[
			{ key: "now", label: "2026", color: "var(--chart-2)" },
			{
				key: "before",
				label: "2025",
				color: "color-mix(in oklab, var(--muted-foreground) 65%, transparent)",
			},
		]}
		resting={{ values: { now: sum("now"), before: sum("before") }, label: "Projects delivered" }}
		xTicks={12}
		height={260}
		label="Projects delivered each month, 2026 against 2025"
	/>
</div>
