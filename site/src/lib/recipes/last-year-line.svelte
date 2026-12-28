<script lang="ts">
	import { LineChart } from "@heyramzi/ui/charts";

	const months = [
		{ now: 42, before: 38 },
		{ now: 47, before: 41 },
		{ now: 55, before: 44 },
		{ now: 51, before: 49 },
		{ now: 58, before: 46 },
		{ now: 64, before: 52 },
		{ now: 49, before: 47 },
		{ now: 36, before: 39 },
		{ now: 61, before: 50 },
		{ now: 68, before: 54 },
		{ now: 72, before: 57 },
		{ now: 59, before: 45 },
	];
	// Real dates, so the axis drops labels by itself on a narrow screen.
	const data = months.map((month, i) => ({ ...month, date: new Date(2026, i, 1) }));
	const monthOf = (date: unknown) => (date as Date).toLocaleDateString("en-US", { month: "short" });
</script>

<div class="w-full max-w-2xl">
	<LineChart
		{data}
		xKey="date"
		series={[
			{ key: "now", label: "2026", color: "var(--chart-2)" },
			{
				key: "before",
				label: "2025",
				color: "color-mix(in oklab, var(--muted-foreground) 65%, transparent)",
			},
		]}
		formatX={monthOf}
		height={260}
		label="Projects delivered each month, 2026 against 2025"
	/>
</div>
