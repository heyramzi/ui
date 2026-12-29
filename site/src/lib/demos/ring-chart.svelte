<script lang="ts">
	import type { Snippet } from "svelte";
	import { Legend, RingChart } from "@heyramzi/ui/charts";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Skeleton } from "@heyramzi/ui/shadcn/skeleton";

	const goals = [
		{ label: "Design", value: 34, maxValue: 40, color: "var(--chart-1)" },
		{ label: "Build", value: 48, maxValue: 60, color: "var(--chart-2)" },
		{ label: "Review", value: 9, maxValue: 20, color: "var(--chart-3)" },
	];
	const budget = [
		{ label: "Ads", value: 6400, maxValue: 6000 },
		{ label: "Tools", value: 0, maxValue: 1200 },
	];
	const pipeline = [
		{ label: "Enterprise contracts billed once a year", value: 1_284_500_000, maxValue: 2e9 },
		{ label: "Monthly plans", value: 640_200_000, maxValue: 2e9 },
	];
	const usd = (v: number) => `$${v.toLocaleString("en-US")}`;
	const CENTER = "flex justify-center";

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

{#snippet legend()}
	<div class="flex flex-col items-center gap-4">
		<RingChart
			data={goals}
			size={220}
			xLabel="Work"
			defaultLabel="Hours done"
			bind:hoveredIndex={hovered}
		/>
		<Legend items={goals} bind:hoveredIndex={hovered} showPercentage />
	</div>
{/snippet}

{#snippet own()}
	<div class={CENTER}>
		<RingChart
			data={[{ label: "Training", value: 74, maxValue: 100, color: "var(--chart-4)" }]}
			size={120}
			ariaLabel="12 days to the race, 74% of the training done"
		>
			<span class="text-2xl leading-none font-semibold tabular-nums">12</span>
			<span class="mt-1 text-2xs text-muted-foreground">days left</span>
		</RingChart>
	</div>
{/snippet}

{#snippet filled()}
	<div class={CENTER}>
		<RingChart data={goals} size={220} xLabel="Work" defaultLabel="Hours done" fill="dither" />
	</div>
{/snippet}

{#snippet over()}
	<div class={CENTER}>
		<RingChart data={budget} size={200} xLabel="Budget" defaultLabel="Spent" formatValue={usd} />
	</div>
{/snippet}

{#snippet long()}
	<div class={CENTER}>
		<RingChart
			data={pipeline}
			size={220}
			xLabel="Plan"
			defaultLabel="Yearly revenue"
			formatValue={usd}
		/>
	</div>
{/snippet}

{#snippet empty()}
	<div class={CENTER}>
		<RingChart data={[]} size={200} />
	</div>
{/snippet}

{#snippet loading()}
	<div class={CENTER} role="status" aria-label="Loading hours">
		<Skeleton class="size-50 rounded-full" />
	</div>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-10">
			{@render row(
				legend,
				"With a legend",
				"Each ring runs to its own goal. Point at a ring or a row and the others fade.",
			)}
			{@render row(
				own,
				"Your own middle",
				"Put a figure in the middle that is not the value of the ring.",
			)}
			{@render row(filled, "Pattern", "The dots get denser toward the end of each arc.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-10">
			{@render row(
				over,
				"Past the goal, and zero",
				"The arc stops at full. A ring at zero shows its track.",
			)}
			{@render row(
				long,
				"Big numbers",
				"The figure shrinks to fit the middle, and a long name takes 2 lines.",
			)}
			{@render row(empty, "No data", "A dashed circle holds the place.")}
			{@render row(loading, "Loading", "A skeleton of the same size holds the place.")}
		</ul>
	</section>
</div>
