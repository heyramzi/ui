<script lang="ts">
	import { BarChart, Legend } from "@heyramzi/ui/charts";

	const leads = [
		{ source: "Search", signed: 14, open: 18, lost: 57 },
		{ source: "LinkedIn", signed: 6, open: 11, lost: 38 },
		{ source: "Referrals", signed: 21, open: 9, lost: 12 },
		{ source: "Events", signed: 5, open: 0, lost: 9 },
	];
	const results = [
		{ key: "signed", label: "Signed", color: "var(--chart-4)" },
		{ key: "open", label: "Still open", color: "var(--chart-2)" },
		{
			key: "lost",
			label: "Lost",
			color: "color-mix(in oklab, var(--chart-1) 22%, var(--card))",
		},
	] as const;
</script>

<div class="flex w-full max-w-2xl flex-col gap-3">
	<BarChart
		data={leads}
		xKey="source"
		xLabel="Source"
		series={[...results]}
		orientation="horizontal"
		leftPadding={76}
		showFigure={false}
		height={240}
		label="How this year's leads ended, by where they came from"
	/>
	<Legend
		layout="horizontal"
		items={results.map((r) => ({
			label: r.label,
			color: r.color,
			value: leads.reduce((sum, lead) => sum + lead[r.key], 0),
		}))}
	/>
</div>
