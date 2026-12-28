<script lang="ts">
	import { DonutChart, type ChartFill } from "@heyramzi/ui/charts";

	const data = [
		{ source: "Direct", visits: 4200, color: "var(--chart-2)" },
		{ source: "Search", visits: 3100, color: "var(--chart-3)" },
		{ source: "Social", visits: 1800, color: "var(--chart-4)" },
		{ source: "Email", visits: 900, color: "var(--chart-5)" },
	];
	const fills: ChartFill[] = ["dither", "hatch", "dots", "lines"];
</script>

<div class="grid w-full gap-8 sm:grid-cols-2">
	{#each fills as fill (fill)}
		<div class="flex min-w-0 flex-col items-center gap-3">
			<DonutChart
				{data}
				valueKey="visits"
				labelKey="source"
				colorKey="color"
				centerLabel="Visits"
				{fill}
				height={220}
			/>
			<p class="text-muted-foreground font-mono text-xs">{fill}</p>
		</div>
	{/each}
</div>
