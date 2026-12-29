<script lang="ts">
	import type { Snippet } from "svelte";
	import { Flag } from "@heyramzi/ui/components/flag";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";

	const names = new Intl.DisplayNames(["en"], { type: "region" });
	const languages = new Intl.DisplayNames(["en"], { type: "language" });
	const countries = ["JP", "PL", "BR", "KE", "GS"];
	const sizes = ["text-xs", "text-sm", "text-2xl"];
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[20rem_minmax(0,1fr)]">
		<div class="w-full max-w-80 min-w-0 text-sm">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet sentence()}
	<p>
		Shipping from <span class="whitespace-nowrap"><Flag code="pt" /> Portugal</span> to
		<span class="whitespace-nowrap"><Flag code="jp" /> Japan</span> and
		<span class="whitespace-nowrap"><Flag code="us" /> the United States</span>.
	</p>
{/snippet}

{#snippet list()}
	<ul class="flex flex-col">
		{#each countries as code (code)}
			<li class="flex items-center gap-2.5 border-b border-border py-2 last:border-b-0">
				<Flag {code} />
				<span class="min-w-0 truncate">{names.of(code)}</span>
				<span class="ml-auto text-xs text-muted-foreground">{code}</span>
			</li>
		{/each}
	</ul>
{/snippet}

{#snippet language()}
	<div class="flex flex-wrap items-center gap-x-4 gap-y-2">
		{#each ["en", "fr", "pt-BR"] as code (code)}
			<span class="inline-flex items-center gap-1.5">
				<Flag language={code} />
				{languages.of(code)}
			</span>
		{/each}
	</div>
{/snippet}

{#snippet letters()}
	<div class="flex items-center gap-4">
		<Flag language="en" showCode />
		<Flag language="fr" showCode />
		<Flag code="jp" showCode />
	</div>
{/snippet}

{#snippet alone()}
	<div class="flex items-center gap-4">
		<Flag code="jp" label="Japan" class="h-8" />
		<Flag code="pl" label="Poland" class="h-8" />
		<Flag code="np" label="Nepal" class="h-8" />
	</div>
{/snippet}

{#snippet size()}
	<div class="flex flex-wrap items-baseline gap-x-4 gap-y-2">
		{#each sizes as text (text)}
			<span class={["whitespace-nowrap", text]}><Flag code="pt" /> Lisbon</span>
		{/each}
	</div>
{/snippet}

{#snippet unknown()}
	<!-- The span keeps the flag's box, so the name lines up with rows that have one. -->
	<div class="flex items-center gap-2.5">
		<span class="inline-block aspect-[3/2] h-[1em] shrink-0"><Flag code="zz" /></span>
		<span>Unknown region</span>
	</div>
{/snippet}

{#snippet noFlag()}
	<Flag language="ar" showCode />
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				sentence,
				"In a sentence",
				"The flag sits on the line of text. A screen reader skips it and says the name once.",
			)}
			{@render row(list, "In a list", "Every flag has the same shape, so the names line up.")}
			{@render row(
				language,
				"For a language",
				"English shows the US flag. A language that names its region keeps it.",
			)}
			{@render row(
				letters,
				"With its code",
				"A screen reader says the letters, since no name stands beside them.",
			)}
			{@render row(
				alone,
				"On its own",
				"Give it a label, and a screen reader says the name of the country.",
			)}
			{@render row(
				size,
				"Sizes",
				"The flag is as tall as the text beside it, or as tall as you set.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(unknown, "Unknown country", "A code we don't know draws nothing.")}
			{@render row(
				noFlag,
				"Language with no flag",
				"Arabic belongs to many countries, so only its letters show.",
			)}
		</ul>
	</section>
</div>
