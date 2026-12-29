<script lang="ts">
	import { GaugeChart, Legend, NumberChart, RingChart, Sparkline } from "@heyramzi/ui/charts";
	import DemoStage from "#lib/DemoStage.svelte";

	const usd = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;
	const channels = [
		{ label: "Organic", value: 4250, maxValue: 5000, color: "var(--chart-1)" },
		{ label: "Paid", value: 3120, maxValue: 5000, color: "var(--chart-2)" },
		{ label: "Email", value: 2100, maxValue: 5000, color: "var(--chart-3)" },
		{ label: "Social", value: 1580, maxValue: 5000, color: "var(--chart-4)" },
	];
	let ringHover = $state<number | null>(null);

	const sparkSeries = Array.from({ length: 24 }, (_, i) => ({
		i,
		v: Math.round(50 + Math.sin(i / 2) * 20 + ((i * 7) % 10)),
	}));
</script>

<div class="flex w-full flex-col gap-4">
	<DemoStage
		title="Gauge with a count-up center"
		note="A notched radial meter that counts up its center value."
	>
		<div class="w-60">
			<GaugeChart
				value={66}
				centerValue={428000}
				defaultLabel="ARR run rate"
				formatOptions={{ style: "currency", currency: "USD", notation: "compact" }}
			/>
		</div>
	</DemoStage>

	<DemoStage
		title="Ring chart and Legend"
		note="Concentric rings with a legend that hovers in step, progress bars included."
	>
		<div class="flex flex-wrap items-center gap-x-6 gap-y-5">
			<div class="w-44">
				<RingChart data={channels} bind:hoveredIndex={ringHover} defaultLabel="Sessions" />
			</div>
			<div class="min-w-40 flex-1">
				<Legend items={channels} bind:hoveredIndex={ringHover} showProgress showPercentage />
			</div>
		</div>
	</DemoStage>

	<DemoStage
		title="Legend on its own"
		note="Progress bars and percentages. Point at a row and the others fade."
	>
		<div class="w-full max-w-sm">
			<Legend title="Traffic by channel" items={channels} showProgress showPercentage />
		</div>
	</DemoStage>

	<DemoStage title="Sparkline" note="A trendline the width of whatever holds it.">
		<div class="flex w-full max-w-sm flex-col gap-4">
			<p class="text-xs text-muted-foreground">showLast: end-cap dot and inline value</p>
			<Sparkline data={sparkSeries} xKey="i" yKey="v" color="var(--chart-1)" showLast />
			<p class="text-xs text-muted-foreground">
				bare: no chrome, for the foot of a card that links
			</p>
			<Sparkline data={sparkSeries} xKey="i" yKey="v" color="var(--chart-1)" height={48} bare />
		</div>
	</DemoStage>

	<DemoStage title="Chart tokens" note="Six CSS custom properties set the colour of every chart.">
		<!-- The name sits beside the colour, not on it: six arbitrary palette entries can't all carry legible text. -->
		<div class="flex w-full max-w-xs flex-col gap-1.5">
			{#each [1, 2, 3, 4, 5, 6] as n (n)}
				<div class="flex items-center gap-2.5 font-mono text-xs">
					<span
						class="h-5 w-10 flex-none rounded-md forced-color-adjust-none shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--border)_65%,transparent)]"
						style="background: var(--chart-{n})"
					></span>
					--chart-{n}
				</div>
			{/each}
		</div>
	</DemoStage>

	<DemoStage title="Number chart" note="A figure on its own, with or without a scale under it.">
		<div class="flex w-full max-w-sm flex-col gap-6">
			<p class="text-xs text-muted-foreground">size=lg: count-up, direction-aware delta</p>
			<NumberChart
				label="Total cash"
				value={128400}
				delta={6.1}
				direction="up-good"
				size="lg"
				caption="across 4 accounts"
				formatOptions={usd}
			/>
			<p class="text-xs text-muted-foreground">share: the scale a lone number can't carry</p>
			<NumberChart
				label="Expenses"
				value={41250}
				delta={-3.4}
				direction="down-good"
				share={0.38}
				shareLabel="of revenue"
				color="var(--chart-4)"
				formatOptions={usd}
			/>
			<p class="text-xs text-muted-foreground">
				bare: no chrome, for a figure inside a band or a panel
			</p>
			<NumberChart
				bare
				label="Net income"
				value={67150}
				delta={0.2}
				direction="up-good"
				share={0.62}
				shareLabel="of revenue"
				color="var(--chart-2)"
				formatOptions={usd}
			/>
		</div>
	</DemoStage>
</div>
