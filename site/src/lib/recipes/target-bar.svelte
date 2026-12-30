<script lang="ts">
	import { BarChart } from "@heyramzi/ui/charts";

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
	const hit = data.filter((d) => d.revenue >= target).length;
	const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
	const gap = (v: number) => `${v < 0 ? "-" : "+"}${money(Math.abs(v))}`;
</script>

<div class="flex w-full max-w-2xl flex-col gap-4">
	<div>
		<p class="text-xl font-semibold tabular-nums">{hit} of {data.length} months</p>
		<p class="text-xs text-muted-foreground">reached {money(target)}</p>
	</div>
	<BarChart
		{data}
		xKey="month"
		yKey="revenue"
		yLabel="Revenue"
		showFigure={false}
		colorOf={(d) =>
			d.revenue >= target
				? "var(--chart-2)"
				: "color-mix(in oklab, var(--chart-2) 28%, transparent)"
		}
		details={(d) => [{ label: "Against target", value: gap(d.revenue - target) }]}
		reference={{ value: target, label: `Target ${money(target)}` }}
		formatValue={money}
		formatTick={(month) => String(month)[0]}
		height={260}
		label="Monthly revenue, with the months that reached the target in full colour"
	/>
</div>
