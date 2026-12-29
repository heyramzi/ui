<script lang="ts">
	import type { Snippet } from "svelte";
	import { FilterChip } from "@heyramzi/ui/components/chip";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";

	const ALL = ["In progress", "Client work", "Mine"];
	const LONG = "Vandenberghe, Oduya and Partners Structural Engineering";

	let filters = $state([...ALL]);
	let later = $state(false);
	let long = $state(true);
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[20rem_minmax(0,1fr)]">
		<div class="flex min-h-7 w-full max-w-80 min-w-0 flex-wrap items-center gap-2">
			{@render part()}
		</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet clears()}
	{#each filters as filter (filter)}
		<FilterChip
			label={filter}
			onclick={() => (filters = filters.filter((one) => one !== filter))}
		/>
	{/each}
	{#if filters.length < ALL.length}
		<Button variant="ghost" size="sm" onclick={() => (filters = [...ALL])}>Put them back</Button>
	{/if}
{/snippet}

{#snippet stays()}
	<FilterChip label="4 start later" pressed={later} onclick={() => (later = !later)} />
{/snippet}

{#snippet tooLong()}
	{#if long}
		<FilterChip label={LONG} onclick={() => (long = false)} />
	{:else}
		<Button variant="ghost" size="sm" onclick={() => (long = true)}>Put it back</Button>
	{/if}
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(clears, "To clear", "A press anywhere on it clears that filter.")}
			{@render row(
				stays,
				"To turn on and off",
				"It stays in the row, and the cross shows while it's on.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(tooLong, "Too long", "The end is cut. Hover it to read the whole name.")}
		</ul>
	</section>
</div>
