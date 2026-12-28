<script lang="ts">
	import { DonutChart, FunnelChart, RingChart } from "@heyramzi/ui/charts";
	import { Button } from "@heyramzi/ui/shadcn/button";

	const rings = [
		{ label: "Move", value: 520, maxValue: 600, color: "var(--chart-4)" },
		{ label: "Exercise", value: 24, maxValue: 30, color: "var(--chart-2)" },
		{ label: "Stand", value: 9, maxValue: 12, color: "var(--chart-1)" },
	];
	const slices = [
		{ source: "Direct", visits: 4200, color: "var(--chart-1)" },
		{ source: "Search", visits: 3100, color: "var(--chart-2)" },
		{ source: "Social", visits: 1800, color: "var(--chart-3)" },
	];
	const stages = [
		{ label: "Leads", value: 318 },
		{ label: "Call", value: 146 },
		{ label: "Proposal", value: 61 },
		{ label: "Signed", value: 27 },
	];
	// An entrance plays once, so each replay draws the charts anew.
	let run = $state(0);
</script>

<div class="flex w-full flex-col items-end gap-4">
	<Button variant="outline" size="sm" onclick={() => run++}>Replay</Button>
	{#key run}
		<div class="grid w-full items-center gap-10 md:grid-cols-2">
			<div class="flex justify-center">
				<RingChart data={rings} size={220} defaultLabel="Today" reveal="particles" />
			</div>
			<DonutChart
				data={slices}
				valueKey="visits"
				labelKey="source"
				colorKey="color"
				centerLabel="Visits"
				reveal="particles"
			/>
			<div class="md:col-span-2">
				<FunnelChart data={stages} yLabel="Deals" label="Sales pipeline" reveal="particles" />
			</div>
		</div>
	{/key}
</div>
