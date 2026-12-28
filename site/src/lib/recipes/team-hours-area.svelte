<script lang="ts">
	import { AreaChart, Legend } from "@heyramzi/ui/charts";

	const data = [
		{ week: "W36", design: 96, development: 142, strategy: 38 },
		{ week: "W37", design: 104, development: 151, strategy: 41 },
		{ week: "W38", design: 88, development: 168, strategy: 36 },
		{ week: "W39", design: 112, development: 174, strategy: 44 },
		{ week: "W40", design: 121, development: 163, strategy: 52 },
		{ week: "W41", design: 109, development: 181, strategy: 47 },
		{ week: "W42", design: 98, development: 192, strategy: 40 },
		{ week: "W43", design: 117, development: 186, strategy: 55 },
		{ week: "W44", design: 126, development: 198, strategy: 58 },
		{ week: "W45", design: 131, development: 204, strategy: 49 },
	];
	// The first series sits at the bottom of the stack.
	const series = [
		{ key: "development", label: "Development", color: "var(--chart-2)" },
		{ key: "design", label: "Design", color: "var(--chart-6)" },
		{ key: "strategy", label: "Strategy", color: "var(--chart-3)" },
	] as const;
	const hours = (v: number) => `${Math.round(v).toLocaleString("en-US")} h`;
</script>

<div class="flex w-full max-w-2xl flex-col gap-3">
	<AreaChart
		{data}
		xKey="week"
		series={[...series]}
		stacked
		formatValue={hours}
		height={260}
		label="Hours tracked by each team, stacked by week"
	/>
	<Legend
		layout="horizontal"
		showValue={false}
		items={series.map((s) => ({ label: s.label, color: s.color, value: 0 }))}
	/>
</div>
