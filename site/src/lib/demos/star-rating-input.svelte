<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { StarRatingInput } from "@heyramzi/ui/components/star-rating-input";

	const labels = ["Poor", "Fair", "Good", "Very good", "Excellent"] as const;
	const reviews = [
		{ who: "Ana Costa", what: "They answered the same day.", stars: 5 },
		{ who: "Leo Martin", what: "The print came a week late.", stars: 2 },
	];

	let rating = $state(0);
	let small = $state(4);
	let focus = $state(3);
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

{#snippet large()}
	<StarRatingInput bind:value={rating} size="lg" {labels} showLabel ariaLabel="Rate the delivery" />
{/snippet}

{#snippet compact()}
	<StarRatingInput bind:value={small} />
{/snippet}

{#snippet readback()}
	<ul class="flex flex-col gap-3 text-sm">
		{#each reviews as { who, what, stars } (who)}
			<li>
				<div class="flex items-center justify-between gap-3">
					<span class="font-medium">{who}</span>
					<StarRatingInput value={stars} readonly ariaLabel="{who}'s rating" />
				</div>
				<p class="text-muted-foreground">{what}</p>
			</li>
		{/each}
	</ul>
{/snippet}

{#snippet none()}
	<StarRatingInput value={0} readonly ariaLabel="Last delivery" />
{/snippet}

{#snippet full()}
	<StarRatingInput value={5} size="lg" {labels} showLabel readonly ariaLabel="Best delivery" />
{/snippet}

<!-- The part's own focus shadow, held on so the ring can be seen at rest. -->
{#snippet focused()}
	<StarRatingInput
		bind:value={focus}
		size="lg"
		ariaLabel="Rate the photos"
		class="[&_[role=slider]]:shadow-(--ring-focus)!"
	/>
{/snippet}

{#snippet disabled()}
	<StarRatingInput value={2} size="lg" disabled ariaLabel="Rate the invoice" />
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				large,
				"Large, with a word",
				"It asks the question. A word says what the stars mean.",
			)}
			{@render row(
				compact,
				"Small",
				"It sits in a row or a table. Two clicks on the first star clear it.",
			)}
			{@render row(readback, "Read only", "It shows a rating somebody gave. It can't be changed.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(none, "No rating", "Every star is empty until somebody picks one.")}
			{@render row(full, "Full", "All 5 stars are on, and the word says so too.")}
			{@render row(
				focused,
				"Focused",
				"The ring goes round the row. The arrow keys add or drop a star.",
			)}
			{@render row(disabled, "Disabled", "It can't be used right now, and the rating still shows.")}
		</ul>
	</section>
</div>
