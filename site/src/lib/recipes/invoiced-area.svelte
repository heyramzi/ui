<script lang="ts">
	import { Sparkline, TrendPill } from "@heyramzi/ui/charts";
	import * as Card from "@heyramzi/ui/shadcn/card";

	const weeks = [
		{ week: "7 Sep", invoiced: 8_200 },
		{ week: "14 Sep", invoiced: 10_400 },
		{ week: "21 Sep", invoiced: 9_100 },
		{ week: "28 Sep", invoiced: 13_800 },
		{ week: "5 Oct", invoiced: 11_600 },
		{ week: "12 Oct", invoiced: 12_900 },
		{ week: "19 Oct", invoiced: 16_300 },
		{ week: "26 Oct", invoiced: 14_700 },
		{ week: "2 Nov", invoiced: 15_200 },
		{ week: "9 Nov", invoiced: 18_900 },
		{ week: "16 Nov", invoiced: 17_400 },
		{ week: "23 Nov", invoiced: 21_500 },
	];
	const total = weeks.reduce((sum, w) => sum + w.invoiced, 0);
	const facts = [
		{ label: "Paid", value: 128_600 },
		{ label: "Sent", value: 29_450 },
		{ label: "Late", value: 11_950 },
	];
	const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
</script>

<Card.Root class="w-full max-w-md">
	<Card.Header>
		<Card.Description>12 weeks of invoices</Card.Description>
		<Card.Title class="text-3xl leading-tight font-semibold tracking-tight tabular-nums">
			{money(total)}
		</Card.Title>
		<Card.Action><TrendPill delta={12.4} /></Card.Action>
	</Card.Header>
	<Sparkline
		bleed
		variant="area"
		data={weeks}
		xKey="week"
		yKey="invoiced"
		label="Invoiced each week"
		yLabel="Invoiced"
		color="var(--chart-2)"
		formatValue={money}
		formatX={(week) => `Week of ${week}`}
		height={150}
	/>
	<Card.Footer>
		<dl class="grid w-full grid-cols-3">
			{#each facts as fact (fact.label)}
				<div>
					<dt class="text-xs text-muted-foreground">{fact.label}</dt>
					<dd class="font-medium tabular-nums">{money(fact.value)}</dd>
				</div>
			{/each}
		</dl>
	</Card.Footer>
</Card.Root>
