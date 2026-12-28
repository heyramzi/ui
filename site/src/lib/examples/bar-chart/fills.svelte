<script lang="ts">
	import { BarChart, type ChartFill } from "@heyramzi/ui/charts";

	const data = [
		{ plan: "Free", users: 4200 },
		{ plan: "Starter", users: 2650 },
		{ plan: "Pro", users: 1480 },
		{ plan: "Team", users: 720 },
		{ plan: "Scale", users: 310 },
	];
	const fills: ChartFill[] = ["dither", "hatch", "dots", "lines"];
</script>

<div class="grid w-full gap-x-8 gap-y-10 md:grid-cols-2">
	{#each fills as fill (fill)}
		<div class="flex min-w-0 flex-col gap-3">
			<p class="text-muted-foreground font-mono text-xs">{fill}</p>
			<BarChart
				{data}
				xKey="plan"
				yKey="users"
				yLabel="Users"
				color="var(--chart-2)"
				{fill}
				height={200}
				label="Users per plan, {fill} fill"
			/>
		</div>
	{/each}
</div>
