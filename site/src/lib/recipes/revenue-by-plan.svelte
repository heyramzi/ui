<script lang="ts">
	import { DonutChart, Legend } from "@heyramzi/ui/charts";

	const plans = [
		{ label: "Team", value: 18_600, color: "var(--chart-2)" },
		{ label: "Studio", value: 11_400, color: "var(--chart-6)" },
		{ label: "Solo", value: 6_900, color: "var(--chart-4)" },
		{ label: "Add-ons", value: 2_300, color: "var(--chart-3)" },
	];
	const total = plans.reduce((sum, p) => sum + p.value, 0);
	const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
</script>

<div class="flex w-full max-w-sm flex-col gap-6">
	<DonutChart
		data={plans}
		valueKey="value"
		labelKey="label"
		colorKey="color"
		innerRadius={92}
		outerRadius={120}
		centerLabel="Each month"
		reveal="particles"
		formatValue={money}
		height={250}
	/>
	<Legend
		items={plans.map((p) => ({ ...p, maxValue: total }))}
		showProgress
		showPercentage
		formatValue={money}
	/>
</div>
