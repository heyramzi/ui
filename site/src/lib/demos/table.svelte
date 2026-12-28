<script lang="ts">
	import type { Snippet } from "svelte";
	import { TableSkeleton } from "@heyramzi/ui/components/data-table";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import * as Alert from "@heyramzi/ui/shadcn/alert";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Checkbox } from "@heyramzi/ui/shadcn/checkbox";
	import * as DropdownMenu from "@heyramzi/ui/shadcn/dropdown-menu";
	import * as Empty from "@heyramzi/ui/shadcn/empty";
	import * as Table from "@heyramzi/ui/shadcn/table";
	import { DotsThree, Receipt, XCircle } from "phosphor-svelte";

	const invoices = [
		{ id: "2026-114", client: "Atelier Morel", due: "12 January", amount: 4200 },
		{ id: "2026-113", client: "Harbor Dental", due: "8 January", amount: 980.5 },
		{ id: "2026-112", client: "Kestrel Surveys", due: "31 December", amount: 12640 },
	];
	const money = (value: number) =>
		value.toLocaleString("en-US", { style: "currency", currency: "USD" });
	const total = money(invoices.reduce((sum, invoice) => sum + invoice.amount, 0));

	let picked = $state(["2026-113"]);
	const all = $derived(picked.length === invoices.length);
	const pick = (id: string, on: boolean) =>
		(picked = on ? [...picked, id] : picked.filter((one) => one !== id));

	const plans = [
		{ name: "Starter", price: "$0" },
		{ name: "Team", price: "$49" },
		{ name: "Studio", price: "$129" },
	];

	const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
	const hours = [
		{ name: "Julien Morel", each: [142, 88, 151, 160, 149, 96] },
		{ name: "Sofia Klein", each: [120, 131, 128, 7, 134, 101] },
		{ name: "Amir Lahlou", each: [98, 104, 1012, 110, 95, 87] },
	];
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="flex min-w-0 flex-col gap-3">
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
		<div class="overflow-hidden rounded-xl bg-card shadow-card">{@render part()}</div>
	</li>
{/snippet}

{#snippet head()}
	<Table.Header>
		<Table.Row>
			<Table.Head>Invoice</Table.Head>
			<Table.Head>Client</Table.Head>
			<Table.Head>Due</Table.Head>
			<Table.Head class="text-end">Amount</Table.Head>
		</Table.Row>
	</Table.Header>
{/snippet}

{#snippet plain()}
	<Table.Root aria-label="Invoices">
		{@render head()}
		<Table.Body>
			{#each invoices as invoice (invoice.id)}
				<Table.Row>
					<Table.Cell class="font-medium">{invoice.id}</Table.Cell>
					<Table.Cell>{invoice.client}</Table.Cell>
					<Table.Cell>{invoice.due}</Table.Cell>
					<Table.Cell class="text-end">{money(invoice.amount)}</Table.Cell>
				</Table.Row>
			{/each}
		</Table.Body>
	</Table.Root>
{/snippet}

{#snippet withTotal()}
	<Table.Root>
		<Table.Caption class="mt-3 mb-3">Invoices sent in December</Table.Caption>
		{@render head()}
		<Table.Body>
			{#each invoices as invoice (invoice.id)}
				<Table.Row>
					<Table.Cell class="font-medium">{invoice.id}</Table.Cell>
					<Table.Cell>{invoice.client}</Table.Cell>
					<Table.Cell>{invoice.due}</Table.Cell>
					<Table.Cell class="text-end">{money(invoice.amount)}</Table.Cell>
				</Table.Row>
			{/each}
		</Table.Body>
		<Table.Footer>
			<Table.Row>
				<Table.Cell colspan={3}>Total</Table.Cell>
				<Table.Cell class="text-end">{total}</Table.Cell>
			</Table.Row>
		</Table.Footer>
	</Table.Root>
{/snippet}

{#snippet pickable()}
	<Table.Root aria-label="Invoices to send">
		<Table.Header>
			<Table.Row>
				<Table.Head class="w-10">
					<Checkbox
						aria-label="Pick every invoice"
						bind:checked={
							() => all, (on) => (picked = on ? invoices.map((invoice) => invoice.id) : [])
						}
						bind:indeterminate={() => picked.length > 0 && !all, () => {}}
					/>
				</Table.Head>
				<Table.Head>Invoice</Table.Head>
				<Table.Head>Client</Table.Head>
				<Table.Head class="text-end">Amount</Table.Head>
			</Table.Row>
		</Table.Header>
		<Table.Body>
			{#each invoices as invoice (invoice.id)}
				{const on = $derived(picked.includes(invoice.id))}
				<Table.Row data-state={on ? "selected" : undefined}>
					<Table.Cell>
						<Checkbox
							aria-label="Pick {invoice.id}"
							bind:checked={() => on, (next) => pick(invoice.id, next)}
						/>
					</Table.Cell>
					<Table.Cell class="font-medium">{invoice.id}</Table.Cell>
					<Table.Cell>{invoice.client}</Table.Cell>
					<Table.Cell class="text-end">{money(invoice.amount)}</Table.Cell>
				</Table.Row>
			{/each}
		</Table.Body>
	</Table.Root>
{/snippet}

{#snippet withMenu()}
	<Table.Root aria-label="Invoices with a menu">
		<Table.Header>
			<Table.Row>
				<Table.Head>Invoice</Table.Head>
				<Table.Head>Client</Table.Head>
				<Table.Head class="text-end">Amount</Table.Head>
				<Table.Head class="w-12"><span class="sr-only">Actions</span></Table.Head>
			</Table.Row>
		</Table.Header>
		<Table.Body>
			{#each invoices as invoice (invoice.id)}
				<Table.Row class="hover-row">
					<Table.Cell class="font-medium">{invoice.id}</Table.Cell>
					<Table.Cell>{invoice.client}</Table.Cell>
					<Table.Cell class="text-end">{money(invoice.amount)}</Table.Cell>
					<Table.Cell class="py-0.5 text-end">
						<DropdownMenu.Root>
							<DropdownMenu.Trigger>
								{#snippet child({ props })}
									<Button
										{...props}
										variant="ghost"
										size="sm"
										icon
										class="row-action"
										aria-label="Actions for {invoice.id}"
									>
										<DotsThree aria-hidden="true" weight="bold" />
									</Button>
								{/snippet}
							</DropdownMenu.Trigger>
							<DropdownMenu.Content align="end">
								<DropdownMenu.Item>Download as PDF</DropdownMenu.Item>
								<DropdownMenu.Item>Send a reminder</DropdownMenu.Item>
							</DropdownMenu.Content>
						</DropdownMenu.Root>
					</Table.Cell>
				</Table.Row>
			{/each}
		</Table.Body>
	</Table.Root>
{/snippet}

{#snippet small()}
	<Table.Root aria-label="Plans" class="min-w-0">
		<Table.Header>
			<Table.Row>
				<Table.Head>Plan</Table.Head>
				<Table.Head class="text-end">Each month</Table.Head>
			</Table.Row>
		</Table.Header>
		<Table.Body>
			{#each plans as plan (plan.name)}
				<Table.Row>
					<Table.Cell class="font-medium">{plan.name}</Table.Cell>
					<Table.Cell class="text-end">{plan.price}</Table.Cell>
				</Table.Row>
			{/each}
		</Table.Body>
	</Table.Root>
{/snippet}

{#snippet wide()}
	<Table.Root aria-label="Hours each month" class="min-w-[56rem]">
		<Table.Header>
			<Table.Row>
				<Table.Head>Person</Table.Head>
				{#each months as month (month)}
					<Table.Head class="text-end">{month}</Table.Head>
				{/each}
				<Table.Head class="text-end">Total</Table.Head>
			</Table.Row>
		</Table.Header>
		<Table.Body>
			{#each hours as person (person.name)}
				<Table.Row>
					<Table.Cell class="font-medium">{person.name}</Table.Cell>
					{#each person.each as value, i (months[i])}
						<Table.Cell class="text-end">{value.toLocaleString("en-US")}</Table.Cell>
					{/each}
					<Table.Cell class="text-end font-medium">
						{person.each.reduce((sum, value) => sum + value, 0).toLocaleString("en-US")}
					</Table.Cell>
				</Table.Row>
			{/each}
		</Table.Body>
	</Table.Root>
{/snippet}

{#snippet long()}
	<Table.Root aria-label="Files">
		<Table.Header>
			<Table.Row>
				<Table.Head>File</Table.Head>
				<Table.Head>Added by</Table.Head>
				<Table.Head class="text-end">Size</Table.Head>
			</Table.Row>
		</Table.Header>
		<Table.Body>
			<Table.Row>
				<Table.Cell wrap class="font-medium">
					atelier_morel_website_redesign_brand_guidelines_final_version_3.pdf
				</Table.Cell>
				<Table.Cell wrap>Maximiliana Vandenbroucke-Oyelaran, Atelier Morel</Table.Cell>
				<Table.Cell class="text-end">18.4 MB</Table.Cell>
			</Table.Row>
			<Table.Row>
				<Table.Cell class="font-medium">Contract.pdf</Table.Cell>
				<Table.Cell>Sofia Klein</Table.Cell>
				<Table.Cell class="text-end">0.2 MB</Table.Cell>
			</Table.Row>
		</Table.Body>
	</Table.Root>
{/snippet}

{#snippet loading()}
	<Table.Root aria-label="Invoices, loading" aria-busy="true">
		{@render head()}
		<TableSkeleton rows={3} columns={[{}, {}, {}, { align: "right", width: "w-16" }]} />
	</Table.Root>
{/snippet}

{#snippet none()}
	<Table.Root aria-label="Invoices, none yet" class="min-w-0">
		{@render head()}
		<Table.Body>
			<Table.Row class="hover:bg-transparent">
				<Table.Cell colspan={4} wrap>
					<Empty.Root>
						<Empty.Header>
							<Empty.Media variant="icon"><Receipt aria-hidden="true" /></Empty.Media>
							<Empty.Title>Send your first invoice</Empty.Title>
							<Empty.Description>It shows here with its due date.</Empty.Description>
						</Empty.Header>
						<Empty.Content>
							<Button size="sm" href="#table-states">Create an invoice</Button>
						</Empty.Content>
					</Empty.Root>
				</Table.Cell>
			</Table.Row>
		</Table.Body>
	</Table.Root>
{/snippet}

{#snippet failed()}
	<Table.Root aria-label="Invoices, not loaded" class="min-w-0">
		{@render head()}
		<Table.Body>
			<Table.Row class="hover:bg-transparent">
				<Table.Cell colspan={4} wrap>
					<Alert.Root variant="destructive">
						<XCircle aria-hidden="true" />
						<Alert.Title>We couldn't load the invoices</Alert.Title>
						<Alert.Description>
							<p>Nothing is lost. <a href="#table-states">Try again</a> in a minute.</p>
						</Alert.Description>
					</Alert.Root>
				</Table.Cell>
			</Table.Row>
		</Table.Body>
	</Table.Root>
{/snippet}

<div class="flex w-full max-w-3xl min-w-0 flex-col gap-12">
	<section id="table-kinds" class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(plain, "Plain", "Amounts sit on the right, so the digits line up.")}
			{@render row(
				withTotal,
				"With a total",
				"The last row adds it up. A caption names the table.",
			)}
			{@render row(
				pickable,
				"Rows you can pick",
				"A picked row turns grey. The top box picks them all.",
			)}
			{@render row(
				withMenu,
				"With a menu",
				"The dots show when you point at the row. A phone always shows them.",
			)}
			{@render row(small, "Small", "Two short columns fit a phone, so nothing scrolls.")}
		</ul>
	</section>

	<section id="table-states" class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(
				wide,
				"Wider than the screen",
				"The table scrolls sideways and the page stays put.",
			)}
			{@render row(long, "Long words", "A long name wraps, so the next column keeps its place.")}
			{@render row(loading, "Loading", "Grey bars hold the place of the rows.")}
			{@render row(none, "No rows", "The headings stay and one button starts the list.")}
			{@render row(failed, "Failed to load", "It says what went wrong and offers another try.")}
		</ul>
	</section>
</div>
