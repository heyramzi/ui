<script lang="ts">
	import { ScatterChart } from "@heyramzi/ui/charts";

	const clients = [
		{ client: "Northwind", hours: 62, margin: 41, revenue: 11_800, service: "Retainer" },
		{ client: "Harbour Hotel", hours: 118, margin: 12, revenue: 14_200, service: "Website" },
		{ client: "Bright Dental", hours: 34, margin: 48, revenue: 5_400, service: "Retainer" },
		{ client: "Atelier Morel", hours: 88, margin: 27, revenue: 9_600, service: "Website" },
		{ client: "Kite & Co", hours: 21, margin: 55, revenue: 3_900, service: "Ads" },
		{ client: "Fjord Coffee", hours: 47, margin: 36, revenue: 6_700, service: "Ads" },
		{ client: "Oakline Homes", hours: 134, margin: 19, revenue: 19_500, service: "Website" },
		{ client: "Pilates Room", hours: 15, margin: 44, revenue: 2_100, service: "Retainer" },
		{ client: "Lumen Legal", hours: 73, margin: 46, revenue: 13_900, service: "Retainer" },
		{ client: "Sundial Travel", hours: 56, margin: 22, revenue: 5_900, service: "Ads" },
		{ client: "Verde Market", hours: 97, margin: 34, revenue: 12_600, service: "Retainer" },
		{ client: "Copper Kettle", hours: 29, margin: 31, revenue: 3_200, service: "Ads" },
	];
</script>

<ScatterChart
	data={clients}
	xKey="hours"
	yKey="margin"
	sizeKey="revenue"
	nameKey="client"
	groupKey="service"
	series={[
		{ key: "Retainer", color: "var(--chart-2)" },
		{ key: "Website", color: "var(--chart-3)" },
		{ key: "Ads", color: "var(--chart-4)" },
	]}
	xLabel="Hours in November"
	yLabel="Margin"
	sizeLabel="Revenue"
	nameLabel="Client"
	formatY={(v) => `${v}%`}
	formatSize={(v) => `$${v.toLocaleString("en")}`}
	label="Hours, margin and revenue per client"
	height={360}
/>
