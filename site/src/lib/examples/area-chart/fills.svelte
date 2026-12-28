<script lang="ts">
	import { AreaChart, type ChartFill } from "@heyramzi/ui/charts";

	const data = [
		{ month: "Jan", revenue: 3200, cost: 1800 },
		{ month: "Feb", revenue: 4100, cost: 2100 },
		{ month: "Mar", revenue: 3800, cost: 2400 },
		{ month: "Apr", revenue: 5300, cost: 2600 },
		{ month: "May", revenue: 6100, cost: 3000 },
		{ month: "Jun", revenue: 7200, cost: 3300 },
		{ month: "Jul", revenue: 6900, cost: 3100 },
		{ month: "Aug", revenue: 8100, cost: 3600 },
	];
	const fills: ChartFill[] = ["dither", "hatch", "dots", "lines"];
</script>

<div class="grid w-full gap-x-8 gap-y-10 md:grid-cols-2">
	{#each fills as fill (fill)}
		<div class="flex min-w-0 flex-col gap-3">
			<p class="text-muted-foreground font-mono text-xs">{fill}</p>
			<AreaChart
				{data}
				xKey="month"
				series={[
					{ key: "revenue", label: "Revenue", color: "var(--chart-2)" },
					{ key: "cost", label: "Cost", color: "var(--chart-3)" },
				]}
				{fill}
				formatValue={(v) => `$${v.toLocaleString("en-US")}`}
				height={200}
				label="Revenue and cost, {fill} fill"
			/>
		</div>
	{/each}
</div>
