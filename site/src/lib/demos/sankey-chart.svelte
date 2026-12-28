<script lang="ts">
	import { SankeyChart } from "@heyramzi/ui/charts";

	const leads = [
		{ source: "referrals", target: "call", value: 64 },
		{ source: "ads", target: "call", value: 48 },
		{ source: "newsletter", target: "call", value: 31 },
		{ source: "newsletter", target: "proposal", value: 14 },
		{ source: "linkedin", target: "call", value: 19 },
		{ source: "call", target: "proposal", value: 88 },
		{ source: "call", target: "lost", value: 74 },
		{ source: "proposal", target: "retainer", value: 36 },
		{ source: "proposal", target: "project", value: 27 },
		{ source: "proposal", target: "lost", value: 39 },
	];
	const stages = [
		{ id: "referrals", label: "Referrals" },
		{ id: "ads", label: "Google Ads" },
		{ id: "newsletter", label: "Newsletter" },
		{ id: "linkedin", label: "LinkedIn" },
		{ id: "call", label: "Call" },
		{ id: "proposal", label: "Proposal" },
		{ id: "retainer", label: "Retainer", color: "var(--success)" },
		{ id: "project", label: "Project", color: "var(--success)" },
		{ id: "lost", label: "Lost" },
	];
</script>

<SankeyChart
	data={leads}
	nodes={stages}
	xLabel="Step"
	yLabel="Leads"
	label="Where leads came from and how they ended"
	height={400}
/>
