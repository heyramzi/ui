<script lang="ts">
	import type { Snippet } from "svelte";
	import { GaugeChart } from "@heyramzi/ui/charts";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Skeleton } from "@heyramzi/ui/shadcn/skeleton";

	const usd = { style: "currency", currency: "USD", notation: "compact" } as const;
	const CENTER = "flex justify-center";

	let score = $state(72);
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

{#snippet notched()}
	<div class={CENTER}><GaugeChart value={72} size={200} label="Health" suffix="%" /></div>
{/snippet}

{#snippet smooth()}
	<div class={CENTER}>
		<GaugeChart
			value={41}
			variant="ring"
			size={200}
			label="Storage used"
			suffix="%"
			color="var(--chart-4)"
		/>
	</div>
{/snippet}

{#snippet own()}
	<div class={CENTER}>
		<GaugeChart
			value={66}
			centerValue={428_000}
			formatOptions={usd}
			size={200}
			label="Yearly revenue"
		/>
	</div>
{/snippet}

{#snippet small()}
	<div class={CENTER}><GaugeChart value={72} size={112} label="Health" suffix="%" /></div>
{/snippet}

{#snippet change()}
	<div class="flex flex-col items-center gap-2">
		<GaugeChart value={score} size={200} label="Health" suffix="%" />
		<Button variant="outline" size="sm" onclick={() => (score = score === 72 ? 38 : 72)}>
			Change the score
		</Button>
	</div>
{/snippet}

{#snippet zero()}
	<div class={CENTER}><GaugeChart value={0} size={200} label="Health" suffix="%" /></div>
{/snippet}

{#snippet over()}
	<div class={CENTER}>
		<GaugeChart
			value={130}
			size={200}
			label="Budget spent this quarter"
			suffix="%"
			color="var(--destructive)"
		/>
	</div>
{/snippet}

{#snippet loading()}
	<div class={CENTER} role="status" aria-label="Loading the score">
		<Skeleton class="size-42 rounded-full" />
	</div>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-10">
			{@render row(notched, "Notches", "Each notch is one step toward 100.")}
			{@render row(smooth, "Ring", "One smooth arc, for a quota or a limit.")}
			{@render row(
				own,
				"A figure of its own",
				"The arc shows how close you are. The middle shows the amount.",
			)}
			{@render row(small, "Small", "The label stops shrinking at 11px, so you can still read it.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-10">
			{@render row(
				change,
				"A new value",
				"The notches fade in or out and the figure counts to its new value.",
			)}
			{@render row(zero, "Zero", "The track stays, so the gauge still reads as a gauge.")}
			{@render row(
				over,
				"Past 100",
				"The arc stops at full and the figure tells the real percent.",
			)}
			{@render row(loading, "Loading", "A skeleton of the same size holds the place.")}
		</ul>
	</section>
</div>
