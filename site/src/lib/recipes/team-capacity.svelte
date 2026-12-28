<script lang="ts">
	import { GaugeChart } from "@heyramzi/ui/charts";
	import * as Card from "@heyramzi/ui/shadcn/card";

	const capacity = 240;
	const booked = 197;
	const off = 16;
	const facts = [
		{ label: "Booked", value: booked },
		{ label: "Time off", value: off },
		{ label: "Free", value: capacity - booked - off },
	];
	const share = Math.round((booked / (capacity - off)) * 100);
</script>

<Card.Root class="w-full max-w-sm">
	<Card.Header>
		<Card.Title>Team capacity</Card.Title>
		<Card.Description>6 people, week of 7 December</Card.Description>
	</Card.Header>
	<Card.Content class="flex justify-center">
		<div class="size-52">
			<GaugeChart
				value={share}
				suffix="%"
				label="Booked"
				color="var(--chart-2)"
				totalNotches={48}
				ariaLabel="{share}% of the week is booked"
			/>
		</div>
	</Card.Content>
	<Card.Footer class="border-t">
		<dl class="grid w-full grid-cols-3">
			{#each facts as fact (fact.label)}
				<div>
					<dt class="text-xs text-muted-foreground">{fact.label}</dt>
					<dd class="font-medium tabular-nums">{fact.value} h</dd>
				</div>
			{/each}
		</dl>
	</Card.Footer>
</Card.Root>
