<script lang="ts">
	import { SankeyChart } from "@heyramzi/ui/charts";

	const leads = [
		{ source: "referrals", target: "signed", value: 21 },
		{ source: "referrals", target: "open", value: 9 },
		{ source: "referrals", target: "lost", value: 12 },
		{ source: "search", target: "signed", value: 14 },
		{ source: "search", target: "open", value: 18 },
		{ source: "search", target: "lost", value: 57 },
		{ source: "linkedin", target: "signed", value: 6 },
		{ source: "linkedin", target: "open", value: 11 },
		{ source: "linkedin", target: "lost", value: 38 },
		{ source: "events", target: "signed", value: 5 },
		{ source: "events", target: "lost", value: 9 },
	];
	const nodes = [
		{ id: "referrals", label: "Referrals", color: "var(--chart-4)" },
		{ id: "search", label: "Search", color: "var(--chart-2)" },
		{ id: "linkedin", label: "LinkedIn", color: "var(--chart-6)" },
		{ id: "events", label: "Events", color: "var(--chart-3)" },
		{ id: "signed", label: "Signed", color: "var(--foreground)" },
		{ id: "open", label: "Still open" },
		{ id: "lost", label: "Lost" },
	];
</script>

<div class="w-full max-w-2xl">
	<SankeyChart
		data={leads}
		{nodes}
		xLabel="Source and result"
		yLabel="Leads"
		formatValue={(v) => v.toLocaleString("en-US")}
		height={320}
		label="Where this year's leads came from, and how they ended"
	/>
</div>
