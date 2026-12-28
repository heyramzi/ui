<script lang="ts">
	import { Legend, RingChart } from "@heyramzi/ui/charts";

	const retainers = [
		{ label: "Harbour Dental", value: 37, maxValue: 40, color: "var(--chart-3)" },
		{ label: "Nordlys Coffee", value: 18, maxValue: 30, color: "var(--chart-2)" },
		{ label: "Vela Sailing", value: 6, maxValue: 20, color: "var(--chart-4)" },
	];
	const hours = (v: number) => `${v} h`;

	// The ring and its row light up together.
	let hovered = $state<number | null>(null);
</script>

<div class="flex w-full max-w-xl flex-wrap items-center justify-center gap-x-12 gap-y-6">
	<RingChart
		data={retainers}
		size={220}
		strokeWidth={9}
		defaultLabel="Used"
		formatValue={hours}
		showGlow={false}
		bind:hoveredIndex={hovered}
		ariaLabel="Retainer hours used this month, by client"
	/>
	<div class="min-w-60 flex-1">
		<Legend
			title="Retainer hours used in December"
			items={retainers}
			showProgress
			showPercentage
			formatValue={hours}
			bind:hoveredIndex={hovered}
		/>
	</div>
</div>
