<script lang="ts">
	import { RingChart, type ChartFill } from "@heyramzi/ui/charts";

	const data = [
		{ label: "Organic", value: 4250, maxValue: 5000, color: "var(--chart-2)" },
		{ label: "Paid", value: 3120, maxValue: 5000, color: "var(--chart-3)" },
		{ label: "Email", value: 2100, maxValue: 5000, color: "var(--chart-4)" },
	];
	const fills: ChartFill[] = ["dither", "hatch", "dots", "lines"];
</script>

<div class="grid gap-x-16 gap-y-10 sm:grid-cols-2">
	{#each fills as fill (fill)}
		<div class="flex flex-col items-center gap-3">
			<RingChart {data} {fill} size={200} defaultLabel="Sessions" />
			<p class="text-muted-foreground font-mono text-xs">{fill}</p>
		</div>
	{/each}
</div>
