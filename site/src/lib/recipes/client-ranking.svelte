<script lang="ts">
	import { BarChart, TrendPill } from "@heyramzi/ui/charts";
	import * as Card from "@heyramzi/ui/shadcn/card";

	const clients = [
		{ client: "Atelier Morel", revenue: 68_400 },
		{ client: "Harbour Dental", revenue: 51_200 },
		{ client: "Nordlys Coffee", revenue: 43_900 },
		{ client: "Pine & Field", revenue: 29_600 },
		{ client: "Studio Okada", revenue: 21_300 },
		{ client: "Vela Sailing", revenue: 14_800 },
	];
	const total = clients.reduce((sum, c) => sum + c.revenue, 0);
	const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
</script>

<Card.Root class="w-full max-w-lg">
	<Card.Header>
		<Card.Description>Revenue by client, 2026</Card.Description>
		<Card.Title class="text-3xl leading-tight font-semibold tracking-tight tabular-nums">
			{money(total)}
		</Card.Title>
		<Card.Action><TrendPill delta={18.2} /></Card.Action>
	</Card.Header>
	<Card.Content>
		<BarChart
			data={clients}
			xKey="client"
			yKey="revenue"
			yLabel="Revenue"
			orientation="horizontal"
			leftPadding={112}
			showFigure={false}
			colorOf={(d) =>
				d === clients[0]
					? "var(--chart-2)"
					: "color-mix(in oklab, var(--chart-2) 28%, transparent)"}
			details={(d) => [{ label: "Share", value: `${Math.round((d.revenue / total) * 100)}%` }]}
			formatValue={money}
			height={240}
			label="Revenue by client in 2026, highest first"
		/>
	</Card.Content>
</Card.Root>
