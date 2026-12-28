<script lang="ts">
	import { BarChart } from "@heyramzi/ui/charts";

	// Average scores out of 10, from the survey each client gets in November.
	const scores = [
		{ question: "Quality", last: 7.1, now: 8.9 },
		{ question: "Deadlines", last: 7.9, now: 6.2 },
		{ question: "Updates", last: 6.4, now: 8.3 },
		{ question: "Price", last: 6.8, now: 6.5 },
		{ question: "Ideas", last: 5.9, now: 7.6 },
		{ question: "Support", last: 7.2, now: 7.9 },
	]
		.map((s) => ({ ...s, change: s.now - s.last }))
		.sort((a, b) => b.change - a.change);
	const score = (v: number) => v.toLocaleString("en-US", { maximumFractionDigits: 1 });
</script>

<div class="flex w-full max-w-lg flex-col gap-6">
	<div>
		<p class="text-xl font-semibold">
			{scores.filter((s) => s.change > 0).length} of {scores.length} scores went up
		</p>
		<p class="text-xs text-muted-foreground">Points gained or lost from 2025 to 2026, out of 10</p>
	</div>
	<BarChart
		data={scores}
		xKey="question"
		yKey="change"
		xLabel="Question"
		yLabel="Change"
		orientation="horizontal"
		leftPadding={76}
		showFigure={false}
		colorOf={(d) => (d.change < 0 ? "var(--destructive)" : "var(--chart-4)")}
		details={(d) => [
			{ label: "2025", value: score(d.last) },
			{ label: "2026", value: score(d.now) },
		]}
		formatValue={(v) => `${v > 0 ? "+" : ""}${score(v)}`}
		height={260}
		label="Change in each client survey score, 2025 to 2026"
	/>
</div>
