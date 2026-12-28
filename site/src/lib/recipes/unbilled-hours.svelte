<script lang="ts">
	import { BarChart } from "@heyramzi/ui/charts";
	import * as Card from "@heyramzi/ui/shadcn/card";

	const reasons = [
		{ reason: "Revisions", hours: 46 },
		{ reason: "Calls", hours: 31 },
		{ reason: "Bug fixes", hours: 22 },
		{ reason: "Waiting", hours: 14 },
		{ reason: "Handover", hours: 9 },
	];
	const rate = 95;
	const total = reasons.reduce((sum, r) => sum + r.hours, 0);
	const hours = (v: number) => `${Math.round(v)} h`;
	const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
</script>

<Card.Root class="w-full max-w-lg">
	<Card.Header>
		<Card.Description>Unbilled hours in November</Card.Description>
		<Card.Title class="text-3xl leading-tight font-semibold tracking-tight tabular-nums">
			{hours(total)}
		</Card.Title>
	</Card.Header>
	<Card.Content>
		<!-- Dots stand for hours with no invoice. Keep the solid fill for hours that have one. -->
		<BarChart
			data={reasons}
			xKey="reason"
			yKey="hours"
			xLabel="Reason"
			yLabel="Hours"
			orientation="horizontal"
			leftPadding={76}
			showFigure={false}
			color="var(--chart-5)"
			fill="dots"
			details={(d) => [{ label: `At $${rate} an hour`, value: money(d.hours * rate) }]}
			formatValue={hours}
			height={220}
			label="Unbilled hours in November, by reason"
		/>
	</Card.Content>
</Card.Root>
