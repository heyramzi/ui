<script lang="ts">
	import { RadarChart } from "@heyramzi/ui/charts";

	const health = [
		{ area: "Communication", q1: 6.2, q2: 8.4 },
		{ area: "Punctual delivery", q1: 7.1, q2: 7.8 },
		{ area: "Budget", q1: 8.3, q2: 6.4 },
		{ area: "Reply speed", q1: 5.4, q2: 8.9 },
		{ area: "Scope control", q1: 4.8, q2: 6.9 },
		{ area: "Quality", q1: 7.9, q2: 8.6 },
	];
</script>

<RadarChart
	data={health}
	xKey="area"
	series={[
		{ key: "q1", label: "First quarter", color: "var(--chart-3)" },
		{ key: "q2", label: "Second quarter", color: "var(--chart-2)" },
	]}
	max={10}
	label="Client scores by quarter"
	height={360}
/>
