<script lang="ts">
	import { FunnelChart } from "@heyramzi/ui/charts";

	const pipeline = [
		{ label: "Leads", value: 318 },
		{ label: "Discovery call", value: 146 },
		{ label: "Audit", value: 88 },
		{ label: "Proposal", value: 61 },
		{ label: "Signed", value: 27 },
	];
	const money = (v: number) => `$${v.toLocaleString("en")}`;
	const value = [
		{ label: "Pitched", value: 412_000 },
		{ label: "Short list", value: 268_000 },
		{ label: "Contract sent", value: 174_000 },
		{ label: "Paid deposit", value: 121_500 },
	];
</script>

<div class="flex w-full flex-col gap-12">
	<FunnelChart data={pipeline} yLabel="Deals" label="Sales pipeline this year" height={280} />
	<FunnelChart
		data={value}
		orientation="vertical"
		color="var(--chart-2)"
		yLabel="Deal value"
		label="Pipeline value this quarter"
		formatValue={money}
		height={260}
	/>
</div>
