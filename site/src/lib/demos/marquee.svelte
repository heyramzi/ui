<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Marquee } from "@heyramzi/ui/effects/marquee";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Pause, Play } from "phosphor-svelte";

	const tools = ["Notion", "ClickUp", "Airtable", "Google Sheets", "Slack", "Asana"];

	let paused = $state(false);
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

{#snippet names()}
	{#each tools as tool (tool)}
		<span class="text-sm font-medium whitespace-nowrap text-muted-foreground">{tool}</span>
	{/each}
{/snippet}

{#snippet sideways()}
	<Marquee gap="2.5rem" speed={30} fade="12%">{@render names()}</Marquee>
{/snippet}

{#snippet back()}
	<Marquee reverse gap="2.5rem" speed={30} fade="12%">{@render names()}</Marquee>
{/snippet}

{#snippet upwards()}
	<Marquee vertical gap="0.75rem" speed={20} fade="25%" class="h-32">{@render names()}</Marquee>
{/snippet}

{#snippet line()}
	<Marquee
		overflowOnly
		speed={30}
		gap="40px"
		fade="16px"
		delay={1000}
		class="max-w-56 text-sm whitespace-nowrap"
	>
		Weekly review with the whole studio team, Thursday
	</Marquee>
{/snippet}

{#snippet held()}
	<div class="flex items-center gap-3">
		<Marquee bind:paused gap="2.5rem" speed={30} fade="12%" class="min-w-0 flex-1">
			{@render names()}
		</Marquee>
		<Button
			variant="outline"
			icon
			aria-label={paused ? "Play the names" : "Pause the names"}
			onclick={() => (paused = !paused)}
		>
			{#if paused}<Play aria-hidden="true" />{:else}<Pause aria-hidden="true" />{/if}
		</Button>
	</div>
{/snippet}

{#snippet fits()}
	<Marquee overflowOnly class="max-w-56 text-sm whitespace-nowrap">Lunch with Lena</Marquee>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				sideways,
				"Sideways",
				"The names loop without a gap. A mouse over them holds them still.",
			)}
			{@render row(back, "Backwards", "A second strip can run against the first.")}
			{@render row(upwards, "Upwards", "Give it a height and the names climb.")}
			{@render row(line, "A long line", "It waits a second, then scrolls to show its end.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(
				held,
				"Paused",
				"The button or a tap on the names stops them. Every endless strip needs this button.",
			)}
			{@render row(fits, "It fits", "A line shorter than its box stays still.")}
		</ul>
	</section>
</div>
