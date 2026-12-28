<script lang="ts">
	import { RadarChart } from "@heyramzi/ui/charts";

	// Days per phase, on 3 finished website projects.
	const phases = [
		{ phase: "Discovery workshop", hotel: 6, clinic: 3, studio: 4 },
		{ phase: "Content audit", hotel: 9, clinic: 5, studio: 2 },
		{ phase: "Wireframes", hotel: 8, clinic: 7, studio: 5 },
		{ phase: "Visual design", hotel: 14, clinic: 8, studio: 12 },
		{ phase: "Client feedback rounds", hotel: 17, clinic: 4, studio: 9 },
		{ phase: "Front-end build", hotel: 16, clinic: 12, studio: 10 },
		{ phase: "CMS setup", hotel: 7, clinic: 9, studio: 3 },
		{ phase: "Content migration", hotel: 11, clinic: 13, studio: 2 },
		{ phase: "Testing and accessibility", hotel: 6, clinic: 8, studio: 4 },
		{ phase: "Launch and training", hotel: 4, clinic: 5, studio: 2 },
	];
</script>

<RadarChart
	data={phases}
	xKey="phase"
	series={[
		{ key: "hotel", label: "Harbour Hotel", color: "var(--chart-3)" },
		{ key: "clinic", label: "Bright Dental", color: "var(--chart-2)" },
		{ key: "studio", label: "Atelier Morel", color: "var(--chart-4)" },
	]}
	formatValue={(v) => `${v} d`}
	label="Days per phase on 3 websites"
	height={420}
/>
