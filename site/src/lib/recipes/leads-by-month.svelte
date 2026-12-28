<script lang="ts">
	import { BarChart } from "@heyramzi/ui/charts";
	import * as Card from "@heyramzi/ui/shadcn/card";

	const months = [
		{ label: "Jan", value: 46 },
		{ label: "Feb", value: 38 },
		{ label: "Mar", value: 41 },
		{ label: "Apr", value: 33 },
		{ label: "May", value: 29 },
		{ label: "Jun", value: 22 },
		{ label: "Jul", value: 12 },
		{ label: "Aug", value: 9 },
		{ label: "Sep", value: 44 },
		{ label: "Oct", value: 49 },
		{ label: "Nov", value: 42 },
		{ label: "Dec", value: 17 },
	];
</script>

<Card.Root class="w-full max-w-lg">
	<Card.Header>
		<Card.Title>New leads in 2026</Card.Title>
		<Card.Description>You got 21 in July and August together.</Card.Description>
	</Card.Header>
	<Card.Content>
		<!-- A dither thins toward zero, so your eye lands on the top of each bar. -->
		<BarChart
			data={months}
			xKey="label"
			yKey="value"
			xLabel="Month"
			yLabel="Leads"
			showFigure={false}
			color="var(--chart-6)"
			fill="dither"
			height={260}
			label="New leads each month in 2026"
		/>
	</Card.Content>
</Card.Root>
