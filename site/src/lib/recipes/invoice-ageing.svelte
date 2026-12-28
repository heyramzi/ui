<script lang="ts">
	import { BarChart } from "@heyramzi/ui/charts";
	import * as Card from "@heyramzi/ui/shadcn/card";

	const bands = [
		{
			age: "Not due",
			amount: 34_600,
			invoices: 9,
			color: "color-mix(in oklab, var(--chart-1) 16%, var(--card))",
		},
		{ age: "1-30", amount: 18_400, invoices: 4, color: "var(--warning-200)" },
		{ age: "31-60", amount: 9_700, invoices: 3, color: "var(--warning)" },
		{ age: "60+", amount: 5_250, invoices: 1, color: "var(--destructive)" },
	];
	const late = bands.slice(1);
	const sum = (rows: typeof bands, key: "amount" | "invoices") =>
		rows.reduce((total, row) => total + row[key], 0);
	const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
</script>

<Card.Root class="w-full max-w-lg">
	<Card.Header>
		<Card.Description>Late invoices</Card.Description>
		<Card.Title class="text-3xl leading-tight font-semibold tracking-tight tabular-nums">
			{money(sum(late, "amount"))}
		</Card.Title>
		<Card.Description>
			{sum(late, "invoices")} of {sum(bands, "invoices")} open invoices are past their due date.
		</Card.Description>
	</Card.Header>
	<Card.Content>
		<BarChart
			data={bands}
			xKey="age"
			yKey="amount"
			xLabel="Days late"
			yLabel="Amount"
			showFigure={false}
			colorOf={(d) => d.color}
			details={(d) => [{ label: "Invoices", value: String(d.invoices) }]}
			formatValue={money}
			height={220}
			label="Unpaid invoices by days late"
		/>
	</Card.Content>
</Card.Root>
