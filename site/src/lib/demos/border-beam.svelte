<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { BorderBeam } from "@heyramzi/ui/effects/border-beam";
	import { Button } from "@heyramzi/ui/shadcn/button";

	let writing = $state(true);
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

{#snippet card()}
	<BorderBeam>
		<div class="rounded-xl border border-border bg-card p-5">
			<p class="text-sm font-medium">Summary</p>
			<p class="text-sm text-muted-foreground">3 tasks are late. They all wait on you.</p>
		</div>
	</BorderBeam>
{/snippet}

{#snippet small()}
	<BorderBeam size="sm" class="w-fit">
		<div class="rounded-lg border border-border bg-card px-3 py-1.5 text-sm">Fix with AI</div>
	</BorderBeam>
{/snippet}

{#snippet line()}
	<BorderBeam size="line">
		<div
			class="rounded-xl border border-border bg-card px-4 pt-3 pb-8 text-sm text-muted-foreground"
		>
			Ask about this project
		</div>
	</BorderBeam>
{/snippet}

{#snippet ocean()}
	<BorderBeam colorVariant="ocean" duration={4}>
		<div class="rounded-xl border border-border bg-card p-5 text-sm">Quarterly plan</div>
	</BorderBeam>
{/snippet}

{#snippet sunset()}
	<BorderBeam colorVariant="sunset" duration={4}>
		<div class="rounded-xl border border-border bg-card p-5 text-sm">Launch checklist</div>
	</BorderBeam>
{/snippet}

{#snippet mono()}
	<BorderBeam colorVariant="mono" duration={4}>
		<div class="rounded-xl border border-border bg-card p-5 text-sm">Meeting notes</div>
	</BorderBeam>
{/snippet}

{#snippet onOff()}
	<BorderBeam active={writing}>
		<div
			class="flex items-center justify-between gap-4 rounded-xl border border-border bg-card py-3 pr-3 pl-5"
		>
			<p class="text-sm" aria-live="polite">{writing ? "Writing the reply" : "Reply ready"}</p>
			<Button variant="outline" size="sm" onclick={() => (writing = !writing)}>
				{writing ? "Stop" : "Write again"}
			</Button>
		</div>
	</BorderBeam>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(card, "Card", "The light goes around the whole edge.")}
			{@render row(small, "Small", "The colours sit closer together, so a button-sized box works.")}
			{@render row(line, "Line", "The light crosses the bottom edge only. It suits a text box.")}
			{@render row(ocean, "Ocean", "One lap takes 4 seconds here. The default is 2.")}
			{@render row(sunset, "Sunset", "Pass colors for a palette of your own.")}
			{@render row(mono, "Mono", "Use it where a colour would say too much.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(onOff, "On and off", "Set active to false and the light fades out.")}
		</ul>
	</section>
</div>
