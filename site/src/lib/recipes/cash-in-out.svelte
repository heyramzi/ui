<script lang="ts">
	import { BarChart, Legend } from "@heyramzi/ui/charts";

	const months = [
		{ month: "Jun", in: 44_700, out: -36_200 },
		{ month: "Jul", in: 39_800, out: -37_900 },
		{ month: "Aug", in: 21_300, out: -35_400 },
		{ month: "Sep", in: 46_200, out: -38_100 },
		{ month: "Oct", in: 33_600, out: -41_700 },
		{ month: "Nov", in: 52_800, out: -39_300 },
	].map((m) => ({ ...m, net: m.in + m.out }));
	const total = (key: "in" | "out" | "net") => months.reduce((sum, m) => sum + m[key], 0);
	const money = (v: number) =>
		`${v < 0 ? "-" : ""}$${Math.abs(Math.round(v)).toLocaleString("en-US")}`;
</script>

<div class="flex w-full max-w-2xl flex-col gap-4">
	<BarChart
		data={months}
		xKey="month"
		xLabel="Month"
		series={[
			{ key: "in", label: "Cash in", color: "var(--chart-2)" },
			{ key: "out", label: "Cash out", color: "var(--chart-3)" },
		]}
		lines={[{ key: "net", label: "Left over", color: "var(--foreground)" }]}
		showFigure={false}
		formatValue={money}
		height={280}
		label="Cash in and out each month, with what was left over"
	/>
	<Legend
		layout="horizontal"
		formatValue={money}
		items={[
			{ label: "In", value: total("in"), color: "var(--chart-2)" },
			{ label: "Out", value: total("out"), color: "var(--chart-3)" },
			{ label: "Left over in 6 months", value: total("net"), color: "var(--foreground)" },
		]}
	/>
</div>
