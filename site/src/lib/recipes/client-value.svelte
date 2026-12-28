<script lang="ts">
	import { BarChart } from "@heyramzi/ui/charts";

	const clients = [
		{ client: "Atelier Morel", hours: 412, margin: 38, revenue: 68_400 },
		{ client: "Harbour Dental", hours: 296, margin: 44, revenue: 51_200 },
		{ client: "Nordlys Coffee", hours: 388, margin: 12, revenue: 43_900 },
		{ client: "Pine & Field", hours: 187, margin: 35, revenue: 29_600 },
		{ client: "Studio Okada", hours: 121, margin: 29, revenue: 21_300 },
		{ client: "Vela Sailing", hours: 94, margin: 47, revenue: 14_800 },
		{ client: "Lark Clinic", hours: 246, margin: 8, revenue: 12_900 },
		{ client: "Fjord Homes", hours: 62, margin: 21, revenue: 7_900 },
	]
		.map((c) => ({ ...c, hourly: (c.revenue * c.margin) / 100 / c.hours }))
		.sort((a, b) => b.hourly - a.hourly);
	// Under this, an hour is worth more on another client.
	const floor = 20;
	const low = clients.filter((c) => c.hourly < floor);
	const hours = low.reduce((sum, c) => sum + c.hours, 0);
	const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
</script>

<div class="flex w-full max-w-2xl flex-col gap-6">
	<div>
		<p class="text-xl font-semibold">
			{low.length} clients leave less than {money(floor)} an hour
		</p>
		<p class="text-xs text-muted-foreground">They took {hours} hours this year.</p>
	</div>
	<BarChart
		data={clients}
		xKey="client"
		yKey="hourly"
		xLabel="Client"
		yLabel="Profit per hour"
		orientation="horizontal"
		leftPadding={112}
		showFigure={false}
		colorOf={(d) => (d.hourly < floor ? "var(--chart-3)" : "var(--chart-2)")}
		details={(d) => [
			{ label: "Hours", value: `${d.hours} h` },
			{ label: "Margin", value: `${d.margin}%` },
			{ label: "Revenue", value: money(d.revenue) },
		]}
		formatValue={money}
		height={300}
		label="Profit for each hour spent on a client, highest first"
	/>
</div>
