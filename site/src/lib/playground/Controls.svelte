<script lang="ts">
	import { ArrowCounterClockwise, Shuffle } from "phosphor-svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import ControlRow from "#lib/playground/ControlRow.svelte";
	import { groupsOf } from "#lib/playground/groups.js";
	import type { Playground } from "#lib/playground/playground.svelte.js";

	// Every setting of one part. One column in a side panel, two where there's room.
	let { playground }: { playground: Playground } = $props();

	const groups = $derived(groupsOf(playground.controls));
	const moved = $derived(playground.changed.length);
	const inCode = $derived(playground.inCode.map((prop) => prop.name));
</script>

<div class="@container">
	<header class="flex min-h-7 items-center gap-1">
		<h2 class="flex-1 text-(length:--text-control) font-semibold">Settings</h2>
		{#if playground.sample}
			<Button variant="ghost" size="sm" onclick={playground.newData}>
				<Shuffle aria-hidden="true" />
				New data
			</Button>
		{/if}
		<Button
			variant="ghost"
			size="sm"
			class="-mr-2.5"
			disabled={!moved}
			onclick={() => playground.reset()}
		>
			<ArrowCounterClockwise aria-hidden="true" />
			Reset
		</Button>
	</header>

	{#each groups as group (group.title)}
		<section class="mt-3 not-first-of-type:mt-6">
			{#if group.title}
				<div class="mb-1"><SectionHeader title={group.title} level={3} /></div>
			{/if}
			<div class="@2xl:grid @2xl:grid-cols-2 @2xl:gap-x-12">
				{#each group.controls as control (control.name)}
					<ControlRow {playground} {control} />
				{/each}
			</div>
		</section>
	{:else}
		<p class="mt-3 text-(length:--text-control) text-muted-foreground">
			This part has no setting to turn.
		</p>
	{/each}

	{#if inCode.length}
		<p class="mt-6 text-xs text-pretty text-muted-foreground">
			Set in code: <span class="font-mono text-2xs">{inCode.join(", ")}</span>
		</p>
	{/if}
</div>
