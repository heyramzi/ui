<script lang="ts">
	import { SankeyChart } from "@heyramzi/ui/charts";

	// One quarter's income on the left, and what it paid for on the right.
	const money = [
		{ source: "Retainers", target: "Payroll", value: 92_000 },
		{ source: "Retainers", target: "Freelancers", value: 14_000 },
		{ source: "Retainers", target: "Profit", value: 31_000 },
		{ source: "Projects", target: "Payroll", value: 38_000 },
		{ source: "Projects", target: "Freelancers", value: 26_000 },
		{ source: "Projects", target: "Software", value: 7_500 },
		{ source: "Training", target: "Software", value: 3_200 },
		{ source: "Training", target: "Profit", value: 11_800 },
	];
</script>

<SankeyChart
	data={money}
	yLabel="Amount"
	label="Where the quarter's income went"
	formatValue={(v) => `$${(v / 1000).toLocaleString("en")}k`}
	height={300}
/>
