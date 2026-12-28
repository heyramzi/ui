<script lang="ts">
	import { WaterfallChart } from "@heyramzi/ui/charts";

	const cash = [
		{ label: "1 June", value: 18_400, total: true },
		{ label: "Retainers", value: 31_500 },
		{ label: "Projects", value: 12_800 },
		{ label: "Payroll", value: -38_200 },
		{ label: "Freelancers", value: -9_600 },
		{ label: "VAT", value: -21_300 },
		{ label: "Software", value: -2_150 },
		{ label: "Late invoice", value: 16_900 },
		{ label: "30 June", total: true },
	];
	const money = (v: number) => `${v < 0 ? "-" : ""}$${Math.abs(v).toLocaleString("en")}`;
</script>

<WaterfallChart
	data={cash}
	label="Cash in June"
	totalLabel="Balance"
	formatValue={money}
	height={300}
/>
