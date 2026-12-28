<script lang="ts">
	import { Sparkline } from "@heyramzi/ui/charts";
	import * as Table from "@heyramzi/ui/shadcn/table";

	const clients = [
		{ name: "Atelier Morel", hours: [22, 26, 31, 29, 38, 41, 44, 48], margin: 38, next: "12 Jan" },
		{ name: "Harbour Dental", hours: [36, 35, 37, 34, 36, 38, 35, 37], margin: 44, next: "18 Dec" },
		{ name: "Nordlys Coffee", hours: [41, 38, 33, 30, 26, 21, 19, 18], margin: 12, next: "9 Jan" },
		{ name: "Pine & Field", hours: [8, 12, 11, 17, 15, 22, 24, 27], margin: 35, next: "22 Dec" },
		{ name: "Studio Okada", hours: [14, 16, 13, 15, 12, 14, 16, 15], margin: 29, next: "6 Jan" },
	];
</script>

<div class="@container w-full max-w-2xl">
	<Table.Root class="min-w-0" aria-label="Clients and the hours spent on each">
		<Table.Header>
			<Table.Row>
				<Table.Head class="pl-0">Client</Table.Head>
				<Table.Head>8 weeks</Table.Head>
				<Table.Head class="text-right">This week</Table.Head>
				<Table.Head class="text-right @max-md:hidden">Margin</Table.Head>
				<Table.Head class="text-right @max-lg:hidden">Next delivery</Table.Head>
			</Table.Row>
		</Table.Header>
		<Table.Body>
			{#each clients as client (client.name)}
				<Table.Row>
					<Table.Cell class="pl-0 font-medium">{client.name}</Table.Cell>
					<Table.Cell>
						<div class="w-16 @md:w-32">
							<Sparkline
								data={client.hours.map((hours, i) => ({ week: i + 1, hours }))}
								xKey="week"
								yKey="hours"
								color="var(--chart-2)"
								formatValue={(v) => `${v} h`}
								formatX={(week) => `Week ${week}`}
								label="Hours on {client.name}"
								height={28}
							/>
						</div>
					</Table.Cell>
					<Table.Cell class="text-right">{client.hours.at(-1)} h</Table.Cell>
					<Table.Cell
						class={["text-right @max-md:hidden", client.margin < 20 && "text-destructive-ink"]}
					>
						{client.margin}%
					</Table.Cell>
					<Table.Cell class="text-right text-muted-foreground @max-lg:hidden">
						{client.next}
					</Table.Cell>
				</Table.Row>
			{/each}
		</Table.Body>
	</Table.Root>
</div>
