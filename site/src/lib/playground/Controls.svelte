<script lang="ts">
	import type { Snippet } from "svelte";
	import { ArrowCounterClockwise, CaretDown, Shuffle } from "phosphor-svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import * as Collapsible from "@heyramzi/ui/shadcn/collapsible";
	import ControlRow from "#lib/playground/ControlRow.svelte";
	import type { Control } from "#lib/playground/controls.js";
	import { groupsOf, isShown } from "#lib/playground/groups.js";
	import type { Playground } from "#lib/playground/playground.svelte.js";

	// Every setting of one part. One column in a side panel, two where there's room. With `lead`,
	// those names come first and the others wait behind "Show all".
	let {
		playground,
		title = "Settings",
		lead,
		actions,
	}: { playground: Playground; title?: string; lead?: string[]; actions?: Snippet } = $props();

	let all = $state(false);
	const first = $derived(
		(lead ?? []).flatMap((name) => playground.controls.find((one) => one.name === name) ?? []),
	);
	const groups = $derived(groupsOf(playground.controls.filter((one) => !lead?.includes(one.name))));
	const moved = $derived(playground.changed.length);
	const inCode = $derived(playground.inCode.map((prop) => prop.name));
</script>

{#snippet rows(controls: Control[])}
	<div class="@2xl:grid @2xl:grid-cols-2 @2xl:gap-x-12">
		{#each controls as control (control.name)}
			<ControlRow {playground} {control} />
		{/each}
	</div>
{/snippet}

{#snippet sections()}
	{#each groups as group (group.title)}
		<section class="mt-3 not-first-of-type:mt-6">
			{#if group.title}
				<div class="mb-1"><SectionHeader title={group.title} level={3} /></div>
			{/if}
			{@render rows(group.controls)}
		</section>
	{/each}
{/snippet}

<div class="@container">
	<header class="flex min-h-7 items-center gap-1">
		<h2 class="flex-1 text-(length:--text-control) font-semibold">{title}</h2>
		{#if actions}
			{@render actions()}
		{:else}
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
		{/if}
	</header>

	{#if lead}
		<div class="mt-3">{@render rows(first)}</div>
		{#if groups.length}
			<Collapsible.Root bind:open={all}>
				<Collapsible.Content>{@render sections()}</Collapsible.Content>
				<Collapsible.Trigger>
					{#snippet child({ props })}
						<Button {...props} variant="ghost" size="sm" class="mt-2 -ml-2.5">
							{all ? "Show fewer" : `Show all ${playground.controls.filter(isShown).length}`}
							<CaretDown
								aria-hidden="true"
								weight="bold"
								class={[
									"size-3 transition-transform duration-fast ease-smooth-out",
									all && "rotate-180",
								]}
							/>
						</Button>
					{/snippet}
				</Collapsible.Trigger>
			</Collapsible.Root>
		{/if}
	{:else}
		{@render sections()}
		{#if !groups.length}
			<p class="mt-3 text-(length:--text-control) text-muted-foreground">
				This part has no setting to turn.
			</p>
		{/if}
		{#if inCode.length}
			<p class="mt-6 text-xs text-pretty text-muted-foreground">
				Set in code: <span class="font-mono text-2xs">{inCode.join(", ")}</span>
			</p>
		{/if}
	{/if}
</div>
