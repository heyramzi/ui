<script lang="ts">
	import { RadialBarChart } from "@heyramzi/ui/charts";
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

<Card.Root class="w-full max-w-md">
	<Card.Header>
		<Card.Title>New leads in 2026</Card.Title>
		<Card.Description>You got 21 in July and August together.</Card.Description>
	</Card.Header>
	<Card.Content>
		<!-- A dither thins toward the centre, so your eye lands on the end of each bar. -->
		<RadialBarChart
			data={months}
			color="var(--chart-6)"
			fill="dither"
			max={50}
			xLabel="Month"
			yLabel="Leads"
			height={330}
			label="New leads each month in 2026"
		/>
	</Card.Content>
</Card.Root>
