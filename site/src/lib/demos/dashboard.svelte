<script lang="ts">
	import type { Snippet } from "svelte";
	import { AreaChart, BarChart } from "@heyramzi/ui/charts";
	import { TableView, type TableColumn } from "@heyramzi/ui/components/table-view";
	import { DetailPanel, EmptyState } from "@heyramzi/ui/components/list-page";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import {
		DashboardSection,
		PanelGrid,
		PeriodFilter,
		StatBand,
		StatTile,
		CHART_HEIGHT,
		DAY_WINDOWS,
	} from "@heyramzi/ui/charts/dashboard";
	import { Skeleton } from "@heyramzi/ui/shadcn/skeleton";
	import { StatusBadge } from "@heyramzi/ui/status";
	import { Bank, ChartLine } from "phosphor-svelte";

	// A small coffee roaster's shop: 180 days of orders, so every window has a previous one to
	// compare against. Built from a formula, not random, so the server and the browser agree.
	const END = Date.UTC(2026, 10, 9);
	const DAY = 86_400_000;
	// Monday to Sunday. Orders peak midweek and sag at the weekend, like most B2C shops.
	const WEEKDAY_PULL = [1.04, 1.12, 1.16, 1.08, 0.98, 0.78, 0.72];
	const days = Array.from({ length: 180 }, (_, i) => {
		const date = END - (179 - i) * DAY;
		const weekday = (new Date(date).getUTCDay() + 6) % 7;
		const wobble = 1 + 0.05 * Math.sin(i * 2.3) + 0.06 * Math.sin(i * 0.21);
		const orders = Math.round((17 + i * 0.045) * WEEKDAY_PULL[weekday] * wobble);
		const basket = 38 + 4 * Math.sin(i * 0.19) + (i % 5);
		const refunds = (i * 7) % 23 === 0 ? 2 : i % 4 === 0 ? 1 : 0;
		return { date, weekday, orders, revenue: Math.round(orders * basket), refunds };
	});

	const products = [
		{ id: "espresso", name: "House espresso, 1 kg", share: 0.34 },
		{ id: "guji", name: "Ethiopia Guji, 250 g", share: 0.21 },
		{ id: "decaf", name: "Colombia decaf, 500 g", share: 0.15 },
		{ id: "sub", name: "Monthly subscription", share: 0.19 },
		{ id: "kettle", name: "Gooseneck kettle", share: 0.11 },
	];

	const windows = DAY_WINDOWS.map((n) => ({ value: String(n), label: `${n}d` }));
	let period = $state("30");

	const n = $derived(Number(period));
	const current = $derived(days.slice(-n));
	const previous = $derived(days.slice(-2 * n, -n));

	const sum = (rows: typeof days, key: "orders" | "revenue" | "refunds") =>
		rows.reduce((total, row) => total + row[key], 0);
	const change = (now: number, before: number) =>
		before ? Math.round(((now - before) / before) * 1000) / 10 : null;

	const money = new Intl.NumberFormat("en-US", {
		style: "currency",
		currency: "USD",
		maximumFractionDigits: 0,
	});
	const whole = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
	const cents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
	const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

	const stats = $derived.by(() => {
		const revenue = sum(current, "revenue");
		const orders = sum(current, "orders");
		const refunds = sum(current, "refunds");
		const before = {
			revenue: sum(previous, "revenue"),
			orders: sum(previous, "orders"),
			refunds: sum(previous, "refunds"),
		};
		const basket = revenue / orders;
		const basketBefore = before.revenue / before.orders;
		const rate = refunds / orders;
		const rateBefore = before.refunds / before.orders;
		return {
			revenue: { value: revenue, delta: change(revenue, before.revenue) },
			orders: { value: orders, delta: change(orders, before.orders) },
			basket: { value: basket, delta: change(basket, basketBefore) },
			refunds: { value: rate, delta: change(rate, rateBefore) },
			total: revenue,
		};
	});

	// Each tile's shape: weekly figures read as a trend, where 90 daily points read as noise. A
	// 7-day window has one week, so it draws its days instead.
	// `end` is where the slice stops in the window, for a figure that looks further back.
	const weekly = (figure: (rows: typeof days, end: number) => number) => {
		const weeks: number[] = [];
		for (let i = current.length % 7; i < current.length; i += 7)
			weeks.push(figure(current.slice(i, i + 7), i + 7));
		return weeks.length > 2 ? weeks : current.map((row, i) => figure([row], i + 1));
	};
	const shapes = $derived({
		revenue: weekly((rows) => sum(rows, "revenue")),
		orders: weekly((rows) => sum(rows, "orders")),
		basket: weekly((rows) => sum(rows, "revenue") / sum(rows, "orders")),
		// Refunds per hundred orders over the trailing 3 weeks: one refund in a quiet week
		// otherwise draws a cliff.
		refunds: weekly((_, end) => {
			const span = current.slice(Math.max(0, end - 21), end);
			return sum(span, "refunds") / sum(span, "orders");
		}),
	});

	const daily = $derived(current.map((row) => ({ date: row.date, revenue: row.revenue })));
	const average = $derived(Math.round(stats.total / n));

	const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
	const byWeekday = $derived(
		WEEKDAYS.map((label, weekday) => ({
			label,
			orders: sum(
				current.filter((row) => row.weekday === weekday),
				"orders",
			),
		})),
	);

	type Product = (typeof products)[number] & { revenue: number };
	const top = $derived(
		products
			.map((p) => ({ ...p, revenue: Math.round(stats.total * p.share) }))
			.sort((a, b) => b.revenue - a.revenue),
	);
	const columns: TableColumn<Product>[] = [
		{ key: "name", label: "Product", class: "truncate" },
		{
			key: "revenue",
			label: "Revenue",
			// Narrower on a phone, so the bar never runs into a long product name.
			class: "w-32 sm:w-40",
			numeric: true,
			strong: true,
			value: (row) => money.format(row.revenue),
			bar: (row) => row.share / products[0].share,
		},
	];
</script>

{#snippet kind(part: Snippet, name: string, use: string)}
	<li class="flex flex-col gap-3">
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
		{@render part()}
	</li>
{/snippet}

{#snippet sales()}
	<DashboardSection title="Sales" note="{day.format(current[0].date)} to {day.format(END)}">
		{#snippet actions()}
			<PeriodFilter
				options={windows}
				value={period}
				onValueChange={(next) => (period = next)}
				ariaLabel="Window"
			/>
		{/snippet}

		<StatBand columns={4}>
			<StatTile
				label="Revenue"
				value={stats.revenue.value}
				format={(v) => money.format(v)}
				deltaPct={stats.revenue.delta}
				direction="up-good"
				lead
				series={shapes.revenue}
			/>
			<StatTile
				label="Orders"
				value={stats.orders.value}
				format={(v) => whole.format(v)}
				deltaPct={stats.orders.delta}
				direction="up-good"
				series={byWeekday.map((d) => ({ label: d.label, value: d.orders }))}
				seriesVariant="bar"
			/>
			<StatTile
				label="Average order"
				value={stats.basket.value}
				format={(v) => cents.format(v)}
				deltaPct={stats.basket.delta}
				direction="up-good"
				series={shapes.basket}
			/>
			<StatTile
				label="Refund rate"
				value={stats.refunds.value}
				format={(v) => `${(v * 100).toFixed(1)}%`}
				deltaPct={stats.refunds.delta}
				direction="down-good"
				series={shapes.refunds}
			/>
		</StatBand>

		<DetailPanel label="Revenue per day">
			<AreaChart
				data={daily}
				xKey="date"
				series={[{ key: "revenue", label: "Revenue" }]}
				height={CHART_HEIGHT}
				formatValue={(v) => money.format(v)}
				formatX={(v) => day.format(Number(v))}
				resting={{ value: average, label: "Daily average" }}
			/>
		</DetailPanel>

		<PanelGrid columns={2}>
			<DetailPanel label="Top products" pad={false}>
				<TableView
					label="Top products"
					rows={top}
					{columns}
					rowKey={(row) => row.id}
					fixed
					minWidth="0"
				/>
			</DetailPanel>
			<DetailPanel label="Orders by weekday">
				<BarChart
					data={byWeekday}
					xKey="label"
					yKey="orders"
					height={232}
					showFigure={false}
					label="Orders by weekday"
					yLabel="Orders"
				/>
			</DetailPanel>
		</PanelGrid>
	</DashboardSection>
{/snippet}

{#snippet tiles()}
	<StatBand columns={3}>
		<StatTile
			label="Business account"
			value="$48,210"
			icon={Bank}
			href="#kinds"
			target="_self"
			hrefLabel="Open"
		/>
		<StatTile label="Paid invoices" value="31 of 40" share={0.78} shareLabel="of the quarter" />
		<StatTile label="Bounced emails" value="4.1%" negative hint="3 of 73 sent">
			{#snippet badge()}
				<StatusBadge tone="destructive">Limit 2%</StatusBadge>
			{/snippet}
		</StatTile>
	</StatBand>
{/snippet}

{#snippet long()}
	<StatBand columns={4}>
		<StatTile
			label="Recurring revenue this year"
			value="$1,284,960,310.50"
			deltaPct={1240}
			direction="up-good"
			lead
			series={[4, 6, 5, 8, 9, 12]}
		/>
		<StatTile
			label="Orders waiting for a delivery date"
			value="128,406"
			deltaPct={-38}
			direction="down-good"
		/>
		<StatTile
			label="Average order"
			value="CHF 12,940.75"
			deltaPct={4}
			direction="up-good"
			hint="Wholesale and shop orders together"
		/>
		<StatTile label="Net result" value="-$1,042,318" deltaPct={-12} direction="up-good" negative />
	</StatBand>
{/snippet}

{#snippet none()}
	<div class="flex flex-col gap-4">
		<StatBand columns={3}>
			<StatTile label="Revenue" value="$0" deltaPct={null} lead />
			<StatTile label="Orders" value="0" deltaPct={null} />
			<StatTile label="Average order" value="No orders" hint="It shows after the first sale" />
		</StatBand>
		<DetailPanel label="Revenue per day">
			<div class="grid" style:min-height="{CHART_HEIGHT}px">
				<EmptyState
					size="sm"
					icon={ChartLine}
					title="No sales yet"
					description="The chart starts with your first order."
				/>
			</div>
		</DetailPanel>
	</div>
{/snippet}

{#snippet loading()}
	<div class="flex flex-col gap-4">
		<StatBand columns={3}>
			{#each { length: 3 }, i (i)}
				<Skeleton class="h-26 rounded-xl" />
			{/each}
		</StatBand>
		<Skeleton class="h-72 rounded-xl" />
	</div>
{/snippet}

<div class="@container flex w-full max-w-4xl flex-col gap-12">
	<section id="kinds" class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-10">
			{@render kind(
				sales,
				"Whole page",
				"The period sits beside the title and changes every number under it.",
			)}
			{@render kind(
				tiles,
				"Number cards",
				"A card can open a page, show a share of a total, or carry the limit it's judged by.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-10">
			{@render kind(
				long,
				"Long numbers",
				"The number stays whole, and the change drops under it when both don't fit.",
			)}
			{@render kind(
				none,
				"No data",
				"A dash says there's nothing to compare yet, and the chart gives way to a message.",
			)}
			{@render kind(loading, "Loading", "Grey blocks hold each card's place.")}
		</ul>
	</section>
</div>
