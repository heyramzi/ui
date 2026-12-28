<script lang="ts">
	import { LineChart } from "@heyramzi/ui/charts";

	const data = [
		{ month: "Jan", retainers: 4200, projects: -1800 },
		{ month: "Feb", retainers: 4600, projects: -2900 },
		{ month: "Mar", retainers: 3900, projects: 1200 },
		{ month: "Apr", retainers: 5100, projects: 3400 },
		{ month: "May", retainers: 5400, projects: 2100 },
		{ month: "Jun", retainers: 4800, projects: -700 },
	];
	const money = (v: number) => `${v < 0 ? "-" : ""}$${Math.abs(v).toLocaleString("en")}`;
</script>

<LineChart
	{data}
	xKey="month"
	series={[
		{ key: "retainers", label: "Retainers", color: "var(--chart-1)" },
		{ key: "projects", label: "Projects", color: "var(--chart-3)" },
	]}
	formatValue={money}
	height={260}
	label="Profit per month, retainers and projects"
/>
