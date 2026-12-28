<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { MagicCard } from "@heyramzi/ui/effects/magic-card";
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

{#snippet plain()}
	<MagicCard>
		<p class="font-medium">Weekly report</p>
		<p class="text-sm text-muted-foreground">Your client gets it on Monday at 9:00.</p>
	</MagicCard>
{/snippet}

{#snippet brand()}
	<MagicCard class="[--magic-card-glow:oklch(0.62_0.19_40)]">
		<p class="text-2xl font-semibold tracking-tight tabular-nums">4,200</p>
		<p class="text-sm text-muted-foreground">Tasks synced this week</p>
	</MagicCard>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-5">
	<SectionHeader title="Kinds" />
	<ul class="flex flex-col gap-8">
		{@render row(plain, "Plain", "Move across the card and its edge lights up under the pointer.")}
		{@render row(brand, "In your colour", "Set --magic-card-glow in a class to pick the light.")}
	</ul>
</div>
