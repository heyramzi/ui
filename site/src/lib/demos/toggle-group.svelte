<script lang="ts">
	import type { Snippet } from "svelte";
	import {
		TextAlignCenter,
		TextAlignLeft,
		TextAlignRight,
		TextB,
		TextItalic,
		TextUnderline,
	} from "phosphor-svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import * as ToggleGroup from "@heyramzi/ui/shadcn/toggle-group";

	let align = $state("left");
	let marks = $state(["bold"]);
	let days = $state(["mon", "wed"]);
	let plain = $state("week");
	let side = $state("top");
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @xl:grid-cols-[13rem_minmax(0,1fr)]">
		<div class="grid min-w-0 justify-items-start">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet aligns()}
	<ToggleGroup.Item value="left" aria-label="Left">
		<TextAlignLeft aria-hidden="true" />
	</ToggleGroup.Item>
	<ToggleGroup.Item value="center" aria-label="Center">
		<TextAlignCenter aria-hidden="true" />
	</ToggleGroup.Item>
	<ToggleGroup.Item value="right" aria-label="Right">
		<TextAlignRight aria-hidden="true" />
	</ToggleGroup.Item>
{/snippet}

{#snippet one()}
	<ToggleGroup.Root type="single" variant="outline" aria-label="Text alignment" bind:value={align}>
		{@render aligns()}
	</ToggleGroup.Root>
{/snippet}

{#snippet several()}
	<ToggleGroup.Root type="multiple" variant="outline" aria-label="Text style" bind:value={marks}>
		<ToggleGroup.Item value="bold" aria-label="Bold"><TextB aria-hidden="true" /></ToggleGroup.Item>
		<ToggleGroup.Item value="italic" aria-label="Italic">
			<TextItalic aria-hidden="true" />
		</ToggleGroup.Item>
		<ToggleGroup.Item value="underline" aria-label="Underline">
			<TextUnderline aria-hidden="true" />
		</ToggleGroup.Item>
	</ToggleGroup.Root>
{/snippet}

{#snippet quiet()}
	<ToggleGroup.Root type="single" aria-label="Period" bind:value={plain}>
		<ToggleGroup.Item value="day">Day</ToggleGroup.Item>
		<ToggleGroup.Item value="week">Week</ToggleGroup.Item>
		<ToggleGroup.Item value="month">Month</ToggleGroup.Item>
	</ToggleGroup.Root>
{/snippet}

{#snippet spaced()}
	<ToggleGroup.Root
		type="multiple"
		variant="outline"
		spacing={1}
		aria-label="Days we send the report"
		bind:value={days}
	>
		<ToggleGroup.Item value="mon">Mon</ToggleGroup.Item>
		<ToggleGroup.Item value="tue">Tue</ToggleGroup.Item>
		<ToggleGroup.Item value="wed">Wed</ToggleGroup.Item>
	</ToggleGroup.Root>
{/snippet}

{#snippet stacked()}
	<ToggleGroup.Root
		type="single"
		variant="outline"
		orientation="vertical"
		aria-label="Caption position"
		bind:value={side}
	>
		<ToggleGroup.Item value="top">Top</ToggleGroup.Item>
		<ToggleGroup.Item value="middle">Middle</ToggleGroup.Item>
		<ToggleGroup.Item value="bottom">Bottom</ToggleGroup.Item>
	</ToggleGroup.Root>
{/snippet}

{#snippet none()}
	<ToggleGroup.Root type="single" variant="outline" aria-label="Alignment, none picked">
		{@render aligns()}
	</ToggleGroup.Root>
{/snippet}

{#snippet oneOff()}
	<ToggleGroup.Root type="single" variant="outline" aria-label="Period, one closed" value="day">
		<ToggleGroup.Item value="day">Day</ToggleGroup.Item>
		<ToggleGroup.Item value="week">Week</ToggleGroup.Item>
		<ToggleGroup.Item value="month" disabled>Month</ToggleGroup.Item>
	</ToggleGroup.Root>
{/snippet}

{#snippet disabled()}
	<ToggleGroup.Root
		type="single"
		variant="outline"
		aria-label="Alignment, disabled"
		value="center"
		disabled
	>
		{@render aligns()}
	</ToggleGroup.Root>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(one, "One choice", "A click on another item moves the choice there.")}
			{@render row(several, "Several", "Each item turns on and off by itself.")}
			{@render row(quiet, "No outline", "It sits in a toolbar that already has an edge.")}
			{@render row(spaced, "Spaced", "The items stand apart, each with its own corners.")}
			{@render row(stacked, "Vertical", "The items stack, for a narrow side panel.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(none, "Nothing picked", "Tab into it, then move with the arrow keys.")}
			{@render row(oneOff, "One item disabled", "The arrow keys skip it.")}
			{@render row(disabled, "Disabled", "The whole group fades, and the choice still shows.")}
		</ul>
	</section>
</div>
