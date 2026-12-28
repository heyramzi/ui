<script lang="ts">
	import { WaterfallChart, type ChartFill } from "@heyramzi/ui/charts";

	const data = [
		{ label: "Quote", value: 48, total: true },
		{ label: "Extras", value: 6 },
		{ label: "Build", value: -30 },
		{ label: "Margin", total: true },
	];
	const fills: ChartFill[] = ["dither", "hatch", "dots", "lines"];
</script>

<div class="grid w-full gap-x-10 gap-y-10 sm:grid-cols-2">
	{#each fills as fill (fill)}
		<div class="flex flex-col gap-3">
			<WaterfallChart
				{data}
				{fill}
				color="var(--chart-2)"
				height={200}
				showFigure={false}
				label="From the quote to the margin"
			/>
			<p class="text-muted-foreground text-center font-mono text-xs">{fill}</p>
		</div>
	{/each}
</div>
