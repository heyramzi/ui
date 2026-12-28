<script lang="ts">
	import { BarChart, Legend } from "@heyramzi/ui/charts";
	import * as Card from "@heyramzi/ui/shadcn/card";

	// Work that's signed for the next 6 months, and what it costs to run the studio.
	const months = [
		{ month: "January", signed: 52_000, costs: 38_000 },
		{ month: "February", signed: 47_500, costs: 38_000 },
		{ month: "March", signed: 43_000, costs: 39_500 },
		{ month: "April", signed: 34_500, costs: 39_500 },
		{ month: "May", signed: 26_000, costs: 39_500 },
		{ month: "June", signed: 18_500, costs: 41_000 },
	];
	const short = months.find((m) => m.signed < m.costs);
	const gap = months.reduce((sum, m) => sum + Math.max(0, m.costs - m.signed), 0);
	const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
</script>

<Card.Root class="w-full max-w-xl">
	<Card.Header>
		<Card.Description>Left to sell before July</Card.Description>
		<Card.Title class="text-3xl leading-tight font-semibold tracking-tight tabular-nums">
			{money(gap)}
		</Card.Title>
		<Card.Description>Signed work stops covering the costs in {short?.month}.</Card.Description>
	</Card.Header>
	<Card.Content>
		<!-- The bars are hatched because nobody has paid for this work yet. -->
		<BarChart
			data={months}
			xKey="month"
			yKey="signed"
			xLabel="Month"
			yLabel="Signed work"
			color="var(--chart-2)"
			fill="hatch"
			lines={[{ key: "costs", label: "Costs", color: "var(--chart-3)" }]}
			showFigure={false}
			formatTick={(month) => String(month).slice(0, 3)}
			formatValue={money}
			height={240}
			label="Signed work against costs for the next 6 months"
		/>
		<Legend
			class="mt-3"
			layout="horizontal"
			showValue={false}
			items={[
				{ label: "Signed work", value: 0, color: "var(--chart-2)" },
				{ label: "Costs", value: 0, color: "var(--chart-3)" },
			]}
		/>
	</Card.Content>
</Card.Root>
