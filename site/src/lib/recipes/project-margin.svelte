<script lang="ts">
	import { BarChart } from "@heyramzi/ui/charts";
	import * as Card from "@heyramzi/ui/shadcn/card";

	const billed = 53_200;
	const costs = [
		{ label: "Build", value: 17_900 },
		{ label: "Design", value: 11_400 },
		{ label: "Bug fixes", value: 4_100 },
		{ label: "Photos", value: 3_600 },
	];
	const margin = { label: "Margin", value: billed - costs.reduce((sum, c) => sum + c.value, 0) };
	const percent = (v: number) => `${Math.round((v / billed) * 100)}%`;
	const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
</script>

<Card.Root class="w-full max-w-2xl">
	<Card.Header>
		<Card.Description>Harbour Dental booking app</Card.Description>
		<Card.Title class="text-3xl leading-tight font-semibold tracking-tight tabular-nums">
			{percent(margin.value)} margin
		</Card.Title>
		<Card.Description>{money(margin.value)} is left from {money(billed)} billed.</Card.Description>
	</Card.Header>
	<Card.Content>
		<BarChart
			data={[...costs, margin]}
			xKey="label"
			yKey="value"
			xLabel="Part"
			yLabel="Amount"
			orientation="horizontal"
			leftPadding={76}
			showFigure={false}
			colorOf={(d) =>
				d === margin ? "var(--chart-4)" : "color-mix(in oklab, var(--chart-2) 45%, var(--card))"
			}
			details={(d) => [{ label: "Share of the price", value: percent(d.value) }]}
			formatValue={money}
			height={240}
			label="What the project's price was spent on, and what is left"
		/>
	</Card.Content>
</Card.Root>
