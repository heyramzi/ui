<script lang="ts">
	import type { Snippet } from "svelte";
	import { InView } from "@heyramzi/ui/effects/reveal";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";

	const steps = [
		{ title: "We listen", text: "A call of 45 minutes about how your team works today." },
		{ title: "We draw the plan", text: "You see every list, status and report before we build." },
		{ title: "We build it", text: "Your data moves over while the team keeps working." },
		{ title: "We hand it over", text: "Two short lessons, then a month of answers." },
	];
	const plan = [
		{ name: "Audit", time: "1 week" },
		{ name: "Blueprint", time: "2 weeks" },
		{ name: "Build", time: "4 weeks" },
		{ name: "Handover", time: "1 week" },
	];
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[24rem_minmax(0,1fr)]">
		<div class="w-full max-w-96 min-w-0">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

<!-- A keyboard can only scroll a region it can focus (axe scrollable-region-focusable). -->
{#snippet panel(label: string, body: Snippet)}
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		class="h-72 overflow-y-auto rounded-xl border border-border bg-background focus-visible:shadow-(--ring-focus) focus-visible:outline-hidden"
		role="region"
		aria-label={label}
		tabindex="0"
	>
		<p class="px-6 pt-6 text-sm text-muted-foreground">Scroll this panel.</p>
		{@render body()}
	</div>
{/snippet}

{#snippet blocks()}
	{#each steps as step (step.title)}
		<InView preset="slide" class="flex min-h-48 flex-col justify-center gap-1 px-6">
			<h3 class="text-xl font-semibold tracking-tight">{step.title}</h3>
			<p class="text-sm text-pretty text-muted-foreground">{step.text}</p>
		</InView>
	{/each}
{/snippet}

{#snippet group()}
	<!-- Taller than what's left of the panel, so the list starts out of view. -->
	<div class="h-64" aria-hidden="true"></div>
	<InView as="ul" preset="slide" stagger={80} class="flex flex-col gap-2 px-6 pb-6">
		{#each plan as { name, time } (name)}
			<li class="flex justify-between gap-4 rounded-lg bg-card px-4 py-3 text-sm shadow-card">
				<span class="font-medium">{name}</span>
				<span class="text-muted-foreground tabular-nums">{time}</span>
			</li>
		{/each}
	</InView>
{/snippet}

{#snippet one()}{@render panel("How we work", blocks)}{/snippet}
{#snippet turn()}{@render panel("How long it takes", group)}{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-5">
	<SectionHeader title="Kinds" />
	<ul class="flex flex-col gap-8">
		{@render row(one, "One block", "Each block rises the first time you reach it.")}
		{@render row(turn, "In turn", "The rows of one list rise one after the other.")}
	</ul>
</div>
