<script lang="ts">
	import { LineChart, type ChartBackdrop } from "@heyramzi/ui/charts";

	const data = [
		{ day: "Mon", opened: 24, closed: 18 },
		{ day: "Tue", opened: 31, closed: 27 },
		{ day: "Wed", opened: 28, closed: 33 },
		{ day: "Thu", opened: 36, closed: 30 },
		{ day: "Fri", opened: 22, closed: 35 },
	];
	const backdrops: ChartBackdrop[] = ["hatch", "dots", "grid"];
</script>

<div class="grid w-full gap-8 md:grid-cols-3">
	{#each backdrops as backdrop (backdrop)}
		<div class="flex min-w-0 flex-col gap-3">
			<p class="text-muted-foreground font-mono text-xs">{backdrop}</p>
			<LineChart
				{data}
				xKey="day"
				series={[
					{ key: "opened", label: "Opened", color: "var(--chart-2)" },
					{ key: "closed", label: "Closed", color: "var(--chart-4)" },
				]}
				{backdrop}
				height={200}
				label="Tickets opened and closed, {backdrop} backdrop"
			/>
		</div>
	{/each}
</div>
