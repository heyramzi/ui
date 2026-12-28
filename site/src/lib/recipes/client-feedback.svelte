<script lang="ts">
	import { RadarChart } from "@heyramzi/ui/charts";

	// Average scores out of 10, from the survey each client gets in November.
	const scores = [
		{ question: "Quality", last: 7.1, now: 8.9 },
		{ question: "Deadlines", last: 7.9, now: 6.2 },
		{ question: "Updates", last: 6.4, now: 8.3 },
		{ question: "Price", last: 6.8, now: 6.5 },
		{ question: "Ideas", last: 5.9, now: 7.6 },
		{ question: "Support", last: 7.2, now: 7.9 },
	];
</script>

<div class="w-full max-w-lg">
	<RadarChart
		data={scores}
		xKey="question"
		xLabel="Question"
		series={[
			{ key: "last", label: "2025", color: "var(--chart-3)" },
			{ key: "now", label: "2026", color: "var(--chart-2)" },
		]}
		max={10}
		formatValue={(v) => v.toLocaleString("en-US", { maximumFractionDigits: 1 })}
		height={330}
		label="Client survey scores in 2025 and 2026"
	/>
</div>
