<script lang="ts">
	import { FunnelChart } from "@heyramzi/ui/charts";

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
	const data = stages.map((stage, i) => ({
		...stage,
		color: i === leak ? "var(--chart-3)" : "color-mix(in oklab, var(--chart-1) 24%, var(--card))",
	}));
</script>

<div class="flex w-full max-w-2xl flex-col gap-6">
	<div>
		<p class="text-xl font-semibold">
			{Math.round((1 - kept[leak - 1]) * 100)}% of deals stop before {stages[
				leak
			].label.toLowerCase()}
		</p>
		<p class="text-xs text-muted-foreground">
			{stages[leak - 1].value - stages[leak].value} deals this quarter
		</p>
	</div>
	<FunnelChart
		{data}
		yLabel="Deals"
		label="Deals at each stage of the pipeline this quarter"
		height={240}
	/>
</div>
