<script lang="ts">
	import { BarChart } from "@heyramzi/ui/charts";

	const months = [
		{ month: "Jan", retainers: 4200, projects: 900, refunds: -600 },
		{ month: "Feb", retainers: 4600, projects: -2900, refunds: -300 },
		{ month: "Mar", retainers: 3900, projects: 1200, refunds: 0 },
		{ month: "Apr", retainers: 5100, projects: 3400, refunds: -1100 },
		{ month: "May", retainers: 5400, projects: -1600, refunds: -900 },
	];
	const clients = [
		{ client: "Northwind", profit: 6200 },
		{ client: "Atelier Morel", profit: 3100 },
		{ client: "Bright Dental", profit: -1400 },
		{ client: "Harbour Hotel", profit: -2600 },
	];
	const money = (v: number) => `${v < 0 ? "-" : ""}$${Math.abs(v).toLocaleString("en")}`;
</script>

<div class="flex w-full flex-col gap-12">
	<BarChart
		data={months}
		xKey="month"
		series={[
			{ key: "retainers", label: "Retainers", color: "var(--chart-2)" },
			{ key: "projects", label: "Projects", color: "var(--chart-3)" },
			{ key: "refunds", label: "Refunds", color: "var(--chart-5)" },
		]}
		formatValue={money}
		height={260}
		label="Profit per month by source"
	/>
	<BarChart
		data={clients}
		xKey="client"
		yKey="profit"
		yLabel="Profit"
		orientation="horizontal"
		leftPadding={100}
		fill="dither"
		formatValue={money}
		height={200}
		label="Profit per client"
	/>
</div>
