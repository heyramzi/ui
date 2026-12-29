<script lang="ts">
	import type { Snippet } from "svelte";
	import { Deck, Slide, Fragment } from "@heyramzi/ui/slides";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";

	const shipped = [
		"Launched the new pricing page",
		"Cut the load time in half",
		"Published forty components",
	];
	const months = ["January", "February", "March", "April", "May", "June"];
	const long =
		"We moved every customer to the new billing system in one night, and nobody lost an invoice. The old system stays readable until the end of June, so support can still look up a payment from before the move. ";
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="flex min-w-0 flex-col gap-3">
		<div class="aspect-video w-full">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet review()}
	<Slide align="start" notes="Open on the headline number.">
		<p class="deck-label">Quarterly review</p>
		<h1 class="deck-title mt-4">Revenue grew 12% this quarter</h1>
		<p class="deck-body mt-4">Here is what we shipped, and what comes next.</p>
	</Slide>
	<Slide align="start">
		<h2 class="deck-title">What we shipped</h2>
		<ul class="mt-6 grid gap-3 p-0 text-left">
			{#each shipped as line, i (line)}
				<Fragment as="li" step={i + 1}><p class="deck-heading">{line}</p></Fragment>
			{/each}
		</ul>
	</Slide>
	<Slide>
		<h2 class="deck-title">Next, the mobile app</h2>
	</Slide>
{/snippet}

{#snippet ink()}
	<Deck theme="ink" title="Quarterly review" class="rounded-xl">{@render review()}</Deck>
{/snippet}

{#snippet paper()}
	<Deck theme="paper" transition="slide" title="Quarterly review on paper" class="rounded-xl">
		{@render review()}
	</Deck>
{/snippet}

{#snippet bare()}
	<Deck controls={false} title="Quarterly review with no controls" class="rounded-xl">
		{@render review()}
	</Deck>
{/snippet}

{#snippet auto()}
	<Deck theme="auto" transition="zoom" title="Quarterly review, light or dark" class="rounded-xl">
		{@render review()}
	</Deck>
{/snippet}

{#snippet unknown()}
	<Deck
		theme="paper"
		title="A slide the app can't draw"
		class="rounded-xl"
		slides={[{ id: "sales", type: "sales-chart", content: null }]}
		registry={{}}
	/>
{/snippet}

{#snippet one()}
	<Deck title="One slide" class="rounded-xl">
		<Slide><h2 class="deck-title">Thank you</h2></Slide>
	</Deck>
{/snippet}

{#snippet sixty()}
	<Deck title="Sixty slides" class="rounded-xl">
		{#each { length: 60 }, i}
			<Slide>
				<h2 class="deck-title">{months[i % 6]}, week {Math.floor(i / 6) + 1}</h2>
			</Slide>
		{/each}
	</Deck>
{/snippet}

{#snippet crowded()}
	<Deck theme="paper" title="Too much text" class="rounded-xl">
		<Slide align="start">
			<h2 class="deck-title">Every customer is now on the new billing system</h2>
			<p class="deck-lead mt-6">{long.repeat(6)}</p>
		</Slide>
	</Deck>
{/snippet}

<div class="@container flex w-full max-w-5xl flex-col gap-12">
	<section id="slide-deck-kinds" class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="grid gap-x-8 gap-y-10 @2xl:grid-cols-2">
			{@render row(
				ink,
				"Dark",
				"Press the arrow keys, swipe, or use the bar. The second slide shows its lines in turn.",
			)}
			{@render row(
				paper,
				"Light",
				"It has the same slides on paper, and they come in from the side.",
			)}
			{@render row(auto, "Light or dark", "It follows the reader's own system setting.")}
			{@render row(bare, "No controls", "The keys and a swipe still turn the slides.")}
		</ul>
	</section>

	<section id="slide-deck-states" class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="grid gap-x-8 gap-y-10 @2xl:grid-cols-2">
			{@render row(one, "One slide", "Both arrows fade, because there is nowhere to go.")}
			{@render row(sixty, "Sixty slides", "The overview scrolls when its slides don't all fit.")}
			{@render row(crowded, "Too much text", "The slide starts at its first line and scrolls.")}
			{@render row(unknown, "Unknown slide", "A deck made from data names a slide it can't draw.")}
		</ul>
	</section>
</div>
