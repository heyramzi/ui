<script lang="ts">
	import { NumberChart, Sparkline } from "@heyramzi/ui/charts";
	import * as Card from "@heyramzi/ui/shadcn/card";

	// `direction` says which way is good news, so a shorter payment delay is green.
	const metrics = [
		{
			label: "Pipeline",
			value: "$184k",
			delta: 9.6,
			direction: "up-good",
			trend: [98, 112, 107, 131, 142, 139, 168, 184],
		},
		{
			label: "Win rate",
			value: "31%",
			delta: 4,
			direction: "up-good",
			trend: [24, 26, 25, 27, 26, 29, 30, 31],
		},
		{
			label: "Days until payment",
			value: "22",
			delta: -15.4,
			direction: "down-good",
			trend: [34, 33, 35, 30, 28, 26, 26, 22],
		},
		{
			label: "Billable hours",
			value: "74%",
			delta: -3.1,
			direction: "up-good",
			trend: [79, 78, 80, 77, 76, 77, 75, 74],
		},
	] as const;
</script>

<Card.Root size="sm" class="@container w-full max-w-2xl">
	<Card.Content class="grid gap-y-6 px-0 @sm:grid-cols-2 @xl:grid-cols-4">
		{#each metrics as { trend, ...metric } (metric.label)}
			<div>
				<NumberChart {...metric} bare class="pt-0" />
				<div class="px-4">
					<Sparkline
						data={trend.map((v, i) => ({ i, v }))}
						xKey="i"
						yKey="v"
						color="var(--chart-2)"
						height={36}
						bare
					/>
				</div>
			</div>
		{/each}
	</Card.Content>
</Card.Root>
