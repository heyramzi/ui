<script lang="ts">
	import { DonutChart, Legend } from "@heyramzi/ui/charts";
	import * as Card from "@heyramzi/ui/shadcn/card";

	const work = [
		{ label: "Client projects", value: 412, color: "var(--chart-2)" },
		{ label: "Retainers", value: 186, color: "var(--chart-6)" },
		{ label: "Sales calls", value: 74, color: "var(--chart-3)" },
		{ label: "Internal", value: 68, color: "color-mix(in oklab, var(--chart-1) 22%, var(--card))" },
	];
	const total = work.reduce((sum, w) => sum + w.value, 0);
	const billable = Math.round(((work[0].value + work[1].value) / total) * 100);
	const hours = (v: number) => `${v} h`;
</script>

<Card.Root class="w-full max-w-xl">
	<Card.Header>
		<Card.Title>Where the hours went</Card.Title>
		<Card.Description>{billable}% of November was billable.</Card.Description>
	</Card.Header>
	<Card.Content class="flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
		<div class="w-52 shrink-0">
			<DonutChart
				data={work}
				valueKey="value"
				labelKey="label"
				colorKey="color"
				innerRadius={78}
				outerRadius={98}
				centerLabel="Total"
				formatValue={hours}
				height={208}
			/>
		</div>
		<div class="min-w-56 flex-1">
			<Legend
				items={work.map((w) => ({ ...w, maxValue: total }))}
				showPercentage
				formatValue={hours}
			/>
		</div>
	</Card.Content>
</Card.Root>
