<script lang="ts">
	import { BarChart } from "@heyramzi/ui/charts";

	const stages = [
		{ label: "Leads", value: 164 },
		{ label: "First call", value: 118 },
		{ label: "Proposal", value: 47 },
		{ label: "Contract", value: 36 },
		{ label: "Signed", value: 28 },
	];
	// The step that keeps the smallest share of the deals before it.
	const kept = stages.slice(1).map((stage, i) => stage.value / stages[i].value);
	const leak = kept.indexOf(Math.min(...kept)) + 1;
	const percent = (share: number) => `${Math.round(share * 100)}%`;
</script>

<div class="flex w-full max-w-2xl flex-col gap-6">
	<div>
		<p class="text-xl font-semibold">
			{percent(1 - kept[leak - 1])} of deals stop before {stages[leak].label.toLowerCase()}
		</p>
		<p class="text-xs text-muted-foreground">
			{stages[leak - 1].value - stages[leak].value} deals this quarter
		</p>
	</div>
	<BarChart
		data={stages}
		xKey="label"
		yKey="value"
		xLabel="Stage"
		yLabel="Deals"
		orientation="horizontal"
		leftPadding={72}
		showFigure={false}
		colorOf={(d) =>
			d === stages[leak]
				? "var(--chart-3)"
				: "color-mix(in oklab, var(--chart-1) 24%, var(--card))"}
		details={(d) => {
			const i = stages.indexOf(d);
			return i > 0
				? [{ label: `Kept from ${stages[i - 1].label.toLowerCase()}`, value: percent(kept[i - 1]) }]
				: [];
		}}
		height={240}
		label="Deals at each stage of the pipeline this quarter"
	/>
</div>
