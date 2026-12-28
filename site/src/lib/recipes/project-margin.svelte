<script lang="ts">
	import { WaterfallChart } from "@heyramzi/ui/charts";
	import * as Card from "@heyramzi/ui/shadcn/card";

	const price = 48_000;
	const steps = [
		{ label: "Quote", value: price, total: true },
		{ label: "Extra pages", value: 5_200 },
		{ label: "Design", value: -11_400 },
		{ label: "Build", value: -17_900 },
		{ label: "Photos", value: -3_600 },
		{ label: "Bug fixes", value: -4_100 },
		{ label: "Margin", total: true },
	];
	const margin = steps.reduce((sum, step) => sum + (step.value ?? 0), 0);
	const billed = price + 5_200;
	const money = (v: number) =>
		`${v < 0 ? "-" : ""}$${Math.abs(Math.round(v)).toLocaleString("en-US")}`;
</script>

<Card.Root class="w-full max-w-2xl">
	<Card.Header>
		<Card.Description>Harbour Dental booking app</Card.Description>
		<Card.Title class="text-3xl leading-tight font-semibold tracking-tight tabular-nums">
			{Math.round((margin / billed) * 100)}% margin
		</Card.Title>
		<Card.Description>{money(margin)} is left from {money(billed)} billed.</Card.Description>
	</Card.Header>
	<Card.Content>
		<WaterfallChart
			data={steps}
			showFigure={false}
			totalLabel="Left"
			formatValue={money}
			color="var(--chart-2)"
			height={260}
			label="What the project's price was spent on"
		/>
	</Card.Content>
</Card.Root>
