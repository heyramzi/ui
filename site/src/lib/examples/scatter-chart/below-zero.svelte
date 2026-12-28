<script lang="ts">
	import { ScatterChart } from "@heyramzi/ui/charts";

	// How far each finished project ran over its deadline and its budget, in percent.
	const projects = [
		{ name: "Hotel website", late: 38, over: 24 },
		{ name: "Clinic rebrand", late: -6, over: -11 },
		{ name: "Coffee shop", late: 12, over: 7 },
		{ name: "Law firm intranet", late: 27, over: 31 },
		{ name: "Travel landing page", late: -14, over: 3 },
		{ name: "Market app", late: 4, over: -5 },
		{ name: "Studio portfolio", late: -9, over: -18 },
		{ name: "Homes brochure", late: 19, over: 11 },
		{ name: "Pilates booking", late: 0, over: 2 },
		{ name: "Kite campaign", late: 8, over: -14 },
	];
	const percent = (v: number) => `${v > 0 ? "+" : ""}${v}%`;
</script>

<ScatterChart
	data={projects}
	xKey="late"
	yKey="over"
	nameKey="name"
	color="var(--chart-2)"
	xLabel="Over deadline"
	yLabel="Over budget"
	nameLabel="Project"
	formatX={percent}
	formatY={percent}
	label="Projects over deadline and over budget"
	height={320}
/>
