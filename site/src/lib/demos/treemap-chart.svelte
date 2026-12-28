<script lang="ts">
	import { TreemapChart } from "@heyramzi/ui/charts";

	const revenue = [
		{
			label: "Retainers",
			children: [
				{ label: "Northwind", value: 96_000 },
				{ label: "Fern & Co", value: 72_000 },
				{ label: "Atlas Labs", value: 54_000 },
				{ label: "Oak Street Dental", value: 31_000 },
				{ label: "Quill", value: 18_000 },
			],
		},
		{
			label: "Projects",
			children: [
				{ label: "Harbor rebrand", value: 64_000 },
				{ label: "Pilot website", value: 42_000 },
				{ label: "Maple Foods", value: 23_500 },
				{ label: "Tidewater", value: 9_000 },
			],
		},
		{
			label: "Audits",
			children: [
				{ label: "Summit Legal", value: 14_500 },
				{ label: "Studio Nine", value: 9_500 },
				{ label: "Juniper", value: 4_800 },
			],
		},
		{
			label: "Training",
			children: [
				{ label: "Workshops", value: 12_000 },
				{ label: "Course", value: 7_200 },
			],
		},
	];
	const money = (v: number) => `$${v.toLocaleString("en")}`;
</script>

<TreemapChart
	data={revenue}
	yLabel="Revenue"
	xLabel="Client"
	label="Revenue by client in 2026"
	formatValue={money}
	height={380}
/>
