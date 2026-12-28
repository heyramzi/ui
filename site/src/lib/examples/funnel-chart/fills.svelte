<script lang="ts">
	import { FunnelChart, type ChartFill } from "@heyramzi/ui/charts";

	const data = [
		{ label: "Leads", value: 164 },
		{ label: "Call", value: 118 },
		{ label: "Signed", value: 47 },
	];
	const fills: ChartFill[] = ["dither", "hatch", "dots", "lines"];
</script>

<div class="grid w-full gap-x-10 gap-y-10 sm:grid-cols-2">
	{#each fills as fill (fill)}
		<div class="flex flex-col gap-3">
			<FunnelChart
				{data}
				{fill}
				color="var(--chart-2)"
				height={200}
				yLabel="Deals"
				label="Deals by stage"
			/>
			<p class="text-muted-foreground text-center font-mono text-xs">{fill}</p>
		</div>
	{/each}
</div>
