<script lang="ts">
	import { AreaChart } from "@heyramzi/ui/charts";

	const target = 42_000;
	const data = [
		{ month: "Jan", revenue: 31_200 },
		{ month: "Feb", revenue: 33_800 },
		{ month: "Mar", revenue: 38_400 },
		{ month: "Apr", revenue: 36_900 },
		{ month: "May", revenue: 41_300 },
		{ month: "Jun", revenue: 44_700 },
		{ month: "Jul", revenue: 39_800 },
		{ month: "Aug", revenue: 34_100 },
		{ month: "Sep", revenue: 46_200 },
		{ month: "Oct", revenue: 49_500 },
		{ month: "Nov", revenue: 52_800 },
	];
	const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
</script>

<div class="w-full max-w-2xl">
	<AreaChart
		{data}
		xKey="month"
		series={[{ key: "revenue", label: "Revenue", color: "var(--chart-2)" }]}
		reference={{ value: target, label: `Target ${money(target)}` }}
		formatValue={money}
		height={260}
		label="Monthly revenue against a $42,000 target"
	/>
</div>
