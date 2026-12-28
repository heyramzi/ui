<script lang="ts">
	import { TreemapChart, TrendPill } from "@heyramzi/ui/charts";
	import * as Card from "@heyramzi/ui/shadcn/card";

	const services = [
		{
			label: "Websites",
			color: "var(--chart-2)",
			children: [
				{ label: "Atelier Morel", value: 48_400 },
				{ label: "Pine & Field", value: 29_600 },
				{ label: "Studio Okada", value: 21_300 },
			],
		},
		{
			label: "Retainers",
			color: "var(--chart-6)",
			children: [
				{ label: "Harbour Dental", value: 36_000 },
				{ label: "Nordlys Coffee", value: 24_000 },
				{ label: "Vela Sailing", value: 14_800 },
			],
		},
		{
			label: "Branding",
			color: "var(--chart-3)",
			children: [
				{ label: "Atelier Morel", value: 20_000 },
				{ label: "Nordlys Coffee", value: 19_900 },
				{ label: "Harbour Dental", value: 15_200 },
			],
		},
	];
	const total = services.flatMap((s) => s.children).reduce((sum, c) => sum + c.value, 0);
	const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
</script>

<Card.Root class="w-full max-w-2xl">
	<Card.Header>
		<Card.Description>Revenue by service, 2026</Card.Description>
		<Card.Title class="text-3xl leading-tight font-semibold tracking-tight tabular-nums">
			{money(total)}
		</Card.Title>
		<Card.Action><TrendPill delta={18.2} /></Card.Action>
	</Card.Header>
	<Card.Content>
		<TreemapChart
			data={services}
			xLabel="Client"
			yLabel="Revenue"
			formatValue={money}
			height={320}
			label="Revenue by client, grouped by service"
		/>
	</Card.Content>
</Card.Root>
