<script lang="ts">
	import { BarChart } from "@heyramzi/ui/charts";
	import * as Card from "@heyramzi/ui/shadcn/card";

	const projects = [
		{ project: "Morel rebrand", profit: 14_200 },
		{ project: "Okada portfolio", profit: 9_600 },
		{ project: "Dental booking", profit: 7_100 },
		{ project: "Coffee shop", profit: 3_400 },
		{ project: "Pine catalogue", profit: 1_200 },
		{ project: "Sailing app", profit: -4_800 },
		{ project: "Clinic intranet", profit: -8_300 },
	];
	const losses = projects.filter((p) => p.profit < 0);
	const money = (v: number) =>
		`${v < 0 ? "-" : ""}$${Math.abs(Math.round(v)).toLocaleString("en-US")}`;
</script>

<Card.Root class="w-full max-w-xl">
	<Card.Header>
		<Card.Title>Finished projects, 2026</Card.Title>
		<Card.Description>
			{losses.length} of {projects.length} projects lost {money(
				losses.reduce((sum, p) => sum - p.profit, 0),
			)} between them.
		</Card.Description>
	</Card.Header>
	<Card.Content>
		<BarChart
			data={projects}
			xKey="project"
			yKey="profit"
			xLabel="Project"
			yLabel="Profit"
			orientation="horizontal"
			leftPadding={112}
			showFigure={false}
			colorOf={(d) => (d.profit < 0 ? "var(--destructive)" : "var(--chart-4)")}
			formatValue={money}
			height={270}
			label="Profit or loss on each project this year"
		/>
	</Card.Content>
</Card.Root>
