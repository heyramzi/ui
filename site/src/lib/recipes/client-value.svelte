<script lang="ts">
	import { ScatterChart } from "@heyramzi/ui/charts";

	const clients = [
		{ client: "Atelier Morel", hours: 412, margin: 38, revenue: 68_400, kind: "Project" },
		{ client: "Harbour Dental", hours: 296, margin: 44, revenue: 51_200, kind: "Retainer" },
		{ client: "Nordlys Coffee", hours: 388, margin: 12, revenue: 43_900, kind: "Retainer" },
		{ client: "Pine & Field", hours: 187, margin: 35, revenue: 29_600, kind: "Project" },
		{ client: "Studio Okada", hours: 121, margin: 29, revenue: 21_300, kind: "Retainer" },
		{ client: "Vela Sailing", hours: 94, margin: 47, revenue: 14_800, kind: "Project" },
		{ client: "Lark Clinic", hours: 246, margin: 8, revenue: 12_900, kind: "Project" },
		{ client: "Fjord Homes", hours: 62, margin: 21, revenue: 7_900, kind: "Retainer" },
	];
</script>

<div class="w-full max-w-2xl">
	<ScatterChart
		data={clients}
		xKey="hours"
		yKey="margin"
		sizeKey="revenue"
		nameKey="client"
		groupKey="kind"
		series={[
			{ key: "Project", label: "Projects", color: "var(--chart-2)" },
			{ key: "Retainer", label: "Retainers", color: "var(--chart-3)" },
		]}
		xLabel="Hours spent"
		yLabel="Margin"
		sizeLabel="Revenue"
		nameLabel="Client"
		formatX={(v) => `${Math.round(v)} h`}
		formatY={(v) => `${Math.round(v)}%`}
		formatSize={(v) => `$${v.toLocaleString("en-US")}`}
		height={320}
		label="Hours spent and margin on each client, sized by revenue"
	/>
</div>
