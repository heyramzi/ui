<script lang="ts">
	import { BarChart, Legend, TrendPill } from "@heyramzi/ui/charts";
	import * as Card from "@heyramzi/ui/shadcn/card";

	const clients = [
		{ client: "Atelier Morel", websites: 48_400, retainers: 0, branding: 20_000 },
		{ client: "Harbour Dental", websites: 0, retainers: 36_000, branding: 15_200 },
		{ client: "Nordlys Coffee", websites: 0, retainers: 24_000, branding: 19_900 },
		{ client: "Pine & Field", websites: 29_600, retainers: 0, branding: 0 },
		{ client: "Studio Okada", websites: 21_300, retainers: 0, branding: 0 },
		{ client: "Vela Sailing", websites: 0, retainers: 14_800, branding: 0 },
	];
	const services = [
		{ key: "websites", label: "Websites", color: "var(--chart-2)" },
		{ key: "retainers", label: "Retainers", color: "var(--chart-6)" },
		{ key: "branding", label: "Branding", color: "var(--chart-3)" },
	] as const;
	const sold = services.map((s) => ({
		label: s.label,
		color: s.color,
		value: clients.reduce((sum, c) => sum + c[s.key], 0),
	}));
	const total = sold.reduce((sum, s) => sum + s.value, 0);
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
	<Card.Content class="flex flex-col gap-3">
		<BarChart
			data={clients}
			xKey="client"
			xLabel="Client"
			series={[...services]}
			orientation="horizontal"
			leftPadding={112}
			showFigure={false}
			formatValue={money}
			height={280}
			label="Revenue from each client, split by service"
		/>
		<Legend layout="horizontal" formatValue={money} items={sold} />
	</Card.Content>
</Card.Root>
