<script lang="ts">
	import type { Snippet } from "svelte";
	import { Legend, RingChart } from "@heyramzi/ui/charts";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";

	const channels = [
		{ label: "Organic", value: 4250, maxValue: 5000, color: "var(--chart-1)" },
		{ label: "Paid", value: 3120, maxValue: 5000, color: "var(--chart-2)" },
		{ label: "Email", value: 2100, maxValue: 5000, color: "var(--chart-3)" },
		{ label: "Social", value: 1580, maxValue: 5000, color: "var(--chart-4)" },
	];
	const long = [
		{ label: "Word of mouth and past client referrals", value: 1_284_500, color: "var(--chart-5)" },
		{ label: "Ads", value: 0, color: "var(--chart-6)" },
	];
	let hovered = $state<number | null>(null);
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[20rem_minmax(0,1fr)]">
		<div class="w-full max-w-80 min-w-0">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet withChart()}
	<div class="flex flex-col gap-4">
		<div class="mx-auto w-44">
			<RingChart data={channels} bind:hoveredIndex={hovered} defaultLabel="Sessions" />
		</div>
		<Legend items={channels} bind:hoveredIndex={hovered} showPercentage />
	</div>
{/snippet}

{#snippet bars()}
	<Legend title="Traffic by channel" items={channels} showProgress showPercentage />
{/snippet}

{#snippet inline()}
	<Legend items={channels} layout="horizontal" showValue={false} />
{/snippet}

{#snippet longNames()}
	<Legend items={long} />
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-10">
			{@render row(
				withChart,
				"With a chart",
				"Point at a row and its ring lights up. The others fade.",
			)}
			{@render row(bars, "With bars", "Each bar shows how close the row is to its goal.")}
			{@render row(
				inline,
				"In a line",
				"The names sit under a chart that already shows the values.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-10">
			{@render row(
				longNames,
				"Long name and zero",
				"The number stays whole, and a zero still has its row.",
			)}
		</ul>
	</section>
</div>
