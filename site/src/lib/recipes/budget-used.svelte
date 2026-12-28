<script lang="ts">
	import { NumberChart } from "@heyramzi/ui/charts";

	const projects = [
		{ name: "Morel website", spent: 18_400, budget: 25_000 },
		{ name: "Harbour booking app", spent: 41_900, budget: 48_000 },
		{ name: "Nordlys rebrand", spent: 13_300, budget: 12_000 },
	];
	const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
	const colorOf = (used: number) =>
		used > 1 ? "var(--destructive)" : used > 0.85 ? "var(--warning)" : "var(--chart-4)";
</script>

<div class="@container w-full max-w-2xl">
	<div class="grid gap-3 @lg:grid-cols-3">
		{#each projects as project (project.name)}
			{const used = project.spent / project.budget}
			<NumberChart
				label={project.name}
				value={project.spent}
				format={money}
				size="lg"
				share={used}
				shareLabel="of {money(project.budget)}"
				color={colorOf(used)}
				negative={used > 1}
			/>
		{/each}
	</div>
</div>
