<script lang="ts">
	import { RadialBarChart, type ChartFill } from "@heyramzi/ui/charts";

	const hours = [
		{ label: "Design", value: 186 },
		{ label: "Web", value: 241 },
		{ label: "SEO", value: 98 },
		{ label: "Ads", value: 132 },
		{ label: "Email", value: 74 },
		{ label: "Support", value: 157 },
	];
	const fills: ChartFill[] = ["dither", "hatch", "dots", "lines"];
</script>

<div class="grid w-full gap-x-8 gap-y-10 md:grid-cols-2">
	{#each fills as fill (fill)}
		<div class="flex min-w-0 flex-col gap-3">
			<p class="text-muted-foreground font-mono text-xs">{fill}</p>
			<RadialBarChart
				data={hours}
				color="var(--chart-2)"
				{fill}
				yLabel="Hours"
				height={260}
				label="Hours per service, {fill} fill"
			/>
		</div>
	{/each}
</div>
